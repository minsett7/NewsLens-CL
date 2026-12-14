import type { AnalysisResponse, AnalysisStats, ArticleMatch, ArticleSummary, Sample, StoredArticle } from './types'

type JsonRecord = Record<string, unknown>

export function isRecord(value: unknown): value is JsonRecord {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

const isString = (value: unknown) => typeof value === 'string'
const isCount = (value: unknown) => typeof value === 'number' && Number.isSafeInteger(value) && value >= 0
const listOf = (value: unknown, check: (item: unknown) => boolean) =>
  Array.isArray(value) && value.every(check)
const mapOf = (value: unknown, check: (item: unknown) => boolean) =>
  isRecord(value) && Object.values(value).every(check)

function isTextRange(value: JsonRecord) {
  return isCount(value.id) && isString(value.text) &&
    typeof value.start === 'number' && isCount(value.start) &&
    typeof value.end === 'number' && isCount(value.end) && value.end > value.start
}

function isSpan(value: unknown) {
  return isRecord(value) && isTextRange(value) && listOf(value.token_ids, isCount)
}

function isLabeledSpan(value: unknown) {
  return isRecord(value) && isSpan(value) && isString(value.label)
}

function isSegment(value: unknown) {
  return isRecord(value) && isString(value.text) && isString(value.explanation) &&
    (value.role === 'root' || value.role === 'prefix' || value.role === 'suffix') &&
    (value.process === 'base' || value.process === 'inflection' || value.process === 'derivation')
}

function isToken(value: unknown) {
  if (!isRecord(value) || !isTextRange(value)) return false
  const { decomposition } = value
  return isCount(value.sentence_id) &&
    (value.kind === 'word' || value.kind === 'punctuation' || value.kind === 'other') &&
    typeof value.is_stop_default === 'boolean' && typeof value.is_stop_effective === 'boolean' &&
    (value.lemma === null || isString(value.lemma)) && (value.stem === null || isString(value.stem)) &&
    isString(value.pos) && isString(value.tag) && mapOf(value.morphology, isString) &&
    (decomposition === null || (
      isRecord(decomposition) && decomposition.source === 'teaching_lexicon' &&
      listOf(decomposition.segments, isSegment)
    )) &&
    (value.chunk_id === null || isCount(value.chunk_id)) && isString(value.chunk_iob) &&
    (value.entity_id === null || isCount(value.entity_id))
}

const statsKeys: Record<keyof AnalysisStats, true> = {
  total_tokens: true,
  word_tokens: true,
  punctuation_tokens: true,
  other_tokens: true,
  sentence_count: true,
  stopword_count: true,
  retained_token_count: true,
  excluded_nonword_count: true,
  chunk_count: true,
  entity_count: true,
  unique_entity_count: true,
}

export function isAnalysisResponse(value: unknown): value is AnalysisResponse {
  if (!isRecord(value)) return false
  const { stats, options, metadata, stopwords } = value
  return isString(value.text) && isRecord(stats) &&
    Object.keys(statsKeys).every((key) => isCount(stats[key])) &&
    isRecord(options) && typeof options.exclude_nonwords === 'boolean' &&
    listOf(options.add_stopwords, isString) && listOf(options.keep_stopwords, isString) &&
    isRecord(metadata) && isString(metadata.model) && isString(metadata.model_version) &&
    isString(metadata.spacy_version) && isString(metadata.nltk_version) &&
    listOf(metadata.pipeline, isString) && metadata.offset_unit === 'unicode_code_point' &&
    listOf(value.tokens, isToken) && listOf(value.sentences, isSpan) &&
    listOf(value.chunks, isLabeledSpan) && listOf(value.entities, isLabeledSpan) &&
    isRecord(stopwords) && listOf(stopwords.retained_token_ids, isCount) &&
    listOf(stopwords.removed_stopword_token_ids, isCount) &&
    listOf(stopwords.excluded_nonword_token_ids, isCount) && isString(stopwords.filtered_text) &&
    typeof stopwords.removed_percentage === 'number' && Number.isFinite(stopwords.removed_percentage) &&
    stopwords.removed_percentage >= 0 && stopwords.removed_percentage <= 100 &&
    mapOf(value.pos_distribution, isCount) && mapOf(value.entity_distribution, isCount) &&
    mapOf(value.chunk_distribution, isCount) && isString(value.chunk_grammar) && listOf(value.warnings, isString)
}

export function isSample(value: unknown): value is Sample {
  return isRecord(value) && isString(value.id) && isString(value.title) &&
    isString(value.category) && isString(value.text) && value.fictional === true
}


function isArticle(value: unknown): value is Record<string, unknown> {
  return isRecord(value) && isString(value.id) && isString(value.title) &&
    (value.kind === 'news' || value.kind === 'blog')
}

export function isArticleSummary(value: unknown): value is ArticleSummary {
  return isArticle(value) && isString(value.preview)
}

export function isArticleMatch(value: unknown): value is ArticleMatch {
  return isRecord(value) && isArticleSummary(value) &&
    listOf(value.matched_terms, isString) &&
    listOf(value.matched_phrases, isString) && listOf(value.matched_entities, isString)
}

export function isStoredArticle(value: unknown): value is StoredArticle {
  return isArticle(value) && isString(value.saved_at) && isAnalysisResponse(value.analysis)
}
