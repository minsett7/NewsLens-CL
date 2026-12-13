import type { AnalysisOptions, AnalysisResponse, Sample, Token, TokenKind } from '../api/types'

export const text = '🙂  The lab.\nThe lab.'

export const sample: Sample = {
  id: 'education',
  category: 'Education',
  title: 'Lab visit',
  text,
  fictional: true,
}

const options: AnalysisOptions = { add_stopwords: [], keep_stopwords: [], exclude_nonwords: true }

function makeToken(id: number, text: string, start: number, kind: TokenKind, isStop = false): Token {
  return {
    id, text, start, end: start + Array.from(text).length, sentence_id: id < 4 ? 0 : 1, kind,
    is_stop_default: isStop, is_stop_effective: isStop,
    lemma: null, stem: null, pos: '', tag: '', morphology: {}, decomposition: null,
    chunk_id: null, chunk_iob: 'O', entity_id: null,
  }
}

export const analysis: AnalysisResponse = {
  text,
  options,
  metadata: {
    model: 'en_core_web_sm', model_version: '3.8.0',
    spacy_version: '3.8.21', nltk_version: '3.9.2',
    pipeline: ['tok2vec', 'tagger'], offset_unit: 'unicode_code_point',
  },
  stats: {
    total_tokens: 7, word_tokens: 4, punctuation_tokens: 2, other_tokens: 1,
    sentence_count: 2, stopword_count: 2, retained_token_count: 2, excluded_nonword_count: 3,
    chunk_count: 0, entity_count: 0, unique_entity_count: 0,
  },
  tokens: [
    makeToken(0, '🙂', 0, 'other'),
    makeToken(1, 'The', 3, 'word', true),
    makeToken(2, 'lab', 7, 'word'),
    makeToken(3, '.', 10, 'punctuation'),
    makeToken(4, 'The', 12, 'word', true),
    makeToken(5, 'lab', 16, 'word'),
    makeToken(6, '.', 19, 'punctuation'),
  ],
  sentences: [
    { id: 0, text: '🙂  The lab.', start: 0, end: 11, token_ids: [0, 1, 2, 3] },
    { id: 1, text: 'The lab.', start: 12, end: 20, token_ids: [4, 5, 6] },
  ],
  stopwords: {
    retained_token_ids: [2, 5], removed_stopword_token_ids: [1, 4],
    excluded_nonword_token_ids: [0, 3, 6], filtered_text: 'lab lab', removed_percentage: 50,
  },
  chunks: [],
  entities: [],
  pos_distribution: { '': 7 },
  chunk_distribution: {},
  entity_distribution: {},
  chunk_grammar: 'NP: {<NN>+}',
  warnings: [],
}

export const filtered: AnalysisResponse = {
  ...analysis,
  options: { add_stopwords: ['lab'], keep_stopwords: ['the'], exclude_nonwords: false },
  stats: { ...analysis.stats, retained_token_count: 5, excluded_nonword_count: 0 },
  tokens: analysis.tokens.map((token) => ({ ...token, is_stop_effective: token.text === 'lab' })),
  stopwords: {
    retained_token_ids: [0, 1, 3, 4, 6], removed_stopword_token_ids: [2, 5],
    excluded_nonword_token_ids: [], filtered_text: '🙂 The . The .', removed_percentage: 50,
  },
}
