export interface Sample {
  id: string
  title: string
  category: string
  text: string
  fictional: true
}

export interface AnalysisOptions {
  exclude_nonwords: boolean
  add_stopwords: string[]
  keep_stopwords: string[]
}

export interface AnalyzeRequest {
  text: string
  options: AnalysisOptions
}

export interface TextRange {
  start: number
  end: number
}

export interface TextSpan extends TextRange {
  id: number
  text: string
  token_ids: number[]
}

export interface LabeledSpan extends TextSpan {
  label: string
}

export type TokenKind = 'word' | 'punctuation' | 'other'

export interface Segment {
  text: string
  role: 'root' | 'prefix' | 'suffix'
  process: 'base' | 'inflection' | 'derivation'
  explanation: string
}

export interface Token extends TextRange {
  id: number
  text: string
  sentence_id: number
  kind: TokenKind
  is_stop_default: boolean
  is_stop_effective: boolean
  lemma: string | null
  stem: string | null
  pos: string
  tag: string
  morphology: Record<string, string>
  decomposition: { source: 'teaching_lexicon'; segments: Segment[] } | null
  chunk_id: number | null
  chunk_iob: string
  entity_id: number | null
}

export interface AnalysisStats {
  total_tokens: number
  word_tokens: number
  punctuation_tokens: number
  other_tokens: number
  sentence_count: number
  stopword_count: number
  retained_token_count: number
  excluded_nonword_count: number
  chunk_count: number
  entity_count: number
  unique_entity_count: number
}

export interface StopwordResult {
  retained_token_ids: number[]
  removed_stopword_token_ids: number[]
  excluded_nonword_token_ids: number[]
  filtered_text: string
  removed_percentage: number
}

export interface AnalysisResponse {
  text: string
  options: AnalysisOptions
  metadata: {
    model: string
    model_version: string
    spacy_version: string
    nltk_version: string
    pipeline: string[]
    offset_unit: 'unicode_code_point'
  }
  stats: AnalysisStats
  tokens: Token[]
  sentences: TextSpan[]
  stopwords: StopwordResult
  chunks: LabeledSpan[]
  entities: LabeledSpan[]
  pos_distribution: Record<string, number>
  entity_distribution: Record<string, number>
  chunk_distribution: Record<string, number>
  chunk_grammar: string
  warnings: string[]
}


export type ArticleKind = 'news' | 'blog'

export interface ArticleUpload {
  title: string
  kind: ArticleKind
  text: string
}

export interface ArticleSummary {
  id: string
  title: string
  kind: ArticleKind
  preview: string
}

export interface ArticleMatch extends ArticleSummary {
  matched_terms: string[]
  matched_phrases: string[]
  matched_entities: string[]
}

export interface StoredArticle extends Omit<ArticleSummary, 'preview'> {
  saved_at: string
  analysis: AnalysisResponse
}
