import type { AnalysisResponse, Sample, Token } from '../api/types'
import { analysis } from './analysisFixture'

const text = '🙂  Apple reopened in New York.\nApple reopened today. 42!'

export const moduleSample: Sample = {
  id: 'business', category: 'Business', title: 'Office reopening', text, fictional: true,
}

const reopened: Token['decomposition'] = {
  source: 'teaching_lexicon',
  segments: [
    { text: 're', role: 'prefix', process: 'derivation', explanation: 'Adds the meaning again.' },
    { text: 'open', role: 'root', process: 'base', explanation: 'Base verb.' },
    { text: 'ed', role: 'suffix', process: 'inflection', explanation: 'Marks past tense.' },
  ],
}

function token(id: number, text: string, start: number, pos: string, tag: string, annotations: Partial<Token> = {}): Token {
  return {
    ...analysis.tokens[0],
    id, text, start, end: start + Array.from(text).length, pos, tag,
    kind: pos === 'PUNCT' ? 'punctuation' : pos === 'SYM' ? 'other' : 'word',
    sentence_id: id < 7 ? 0 : id < 11 ? 1 : 2,
    ...annotations,
  }
}

export const moduleAnalysis: AnalysisResponse = {
  ...analysis,
  text,
  stats: {
    total_tokens: 13, word_tokens: 9, punctuation_tokens: 3, other_tokens: 1,
    sentence_count: 3, stopword_count: 1, retained_token_count: 8, excluded_nonword_count: 4,
    chunk_count: 5, entity_count: 4, unique_entity_count: 3,
  },
  tokens: [
    token(0, '🙂', 0, 'SYM', 'SYM'),
    token(1, 'Apple', 3, 'PROPN', 'NNP', { entity_id: 0, chunk_id: 0, chunk_iob: 'B-NP' }),
    token(2, 'reopened', 9, 'VERB', 'VBD', {
      lemma: 'reopen', stem: 'reopen', morphology: { Tense: 'Past', VerbForm: 'Fin' },
      decomposition: reopened, chunk_id: 1, chunk_iob: 'B-VP',
    }),
    token(3, 'in', 18, 'ADP', 'IN', {
      is_stop_default: true, is_stop_effective: true, chunk_id: 2, chunk_iob: 'B-PP',
    }),
    token(4, 'New', 21, 'PROPN', 'NNP', { entity_id: 1, chunk_id: 2, chunk_iob: 'I-PP' }),
    token(5, 'York', 25, 'PROPN', 'NNP', { entity_id: 1, chunk_id: 2, chunk_iob: 'I-PP' }),
    token(6, '.', 29, 'PUNCT', '.'),
    token(7, 'Apple', 31, 'PROPN', 'NNP', { entity_id: 2, chunk_id: 3, chunk_iob: 'B-NP' }),
    token(8, 'reopened', 37, 'VERB', 'VBD', {
      lemma: 'reopen', stem: 'reopen', morphology: { Tense: 'Past', VerbForm: 'Fin' },
      decomposition: reopened, chunk_id: 4, chunk_iob: 'B-VP',
    }),
    token(9, 'today', 46, 'NOUN', 'NN', { entity_id: 3 }),
    token(10, '.', 51, 'PUNCT', '.'),
    token(11, '42', 53, 'X-NOVEL', 'FUTURE', { lemma: '42' }),
    token(12, '!', 55, 'PUNCT', '.'),
  ],
  sentences: [
    { id: 0, text: '🙂  Apple reopened in New York.', start: 0, end: 30, token_ids: [0, 1, 2, 3, 4, 5, 6] },
    { id: 1, text: 'Apple reopened today.', start: 31, end: 52, token_ids: [7, 8, 9, 10] },
    { id: 2, text: '42!', start: 53, end: 56, token_ids: [11, 12] },
  ],
  chunks: [
    { id: 0, label: 'NP', text: 'Apple', start: 3, end: 8, token_ids: [1] },
    { id: 1, label: 'VP', text: 'reopened', start: 9, end: 17, token_ids: [2] },
    { id: 2, label: 'PP', text: 'in New York', start: 18, end: 29, token_ids: [3, 4, 5] },
    { id: 3, label: 'NP', text: 'Apple', start: 31, end: 36, token_ids: [7] },
    { id: 4, label: 'VP', text: 'reopened', start: 37, end: 45, token_ids: [8] },
  ],
  entities: [
    { id: 0, text: 'Apple', label: 'ORG', start: 3, end: 8, token_ids: [1] },
    { id: 1, text: 'New York', label: 'CUSTOM_REGION', start: 21, end: 29, token_ids: [4, 5] },
    { id: 2, text: 'Apple', label: 'ORG', start: 31, end: 36, token_ids: [7] },
    { id: 3, text: 'today', label: 'DATE', start: 46, end: 51, token_ids: [9] },
  ],
  stopwords: {
    retained_token_ids: [1, 2, 4, 5, 7, 8, 9, 11], removed_stopword_token_ids: [3],
    excluded_nonword_token_ids: [0, 6, 10, 12],
    filtered_text: 'Apple reopened New York Apple reopened today 42', removed_percentage: 100 / 9,
  },
  pos_distribution: { SYM: 1, PROPN: 4, VERB: 2, ADP: 1, PUNCT: 3, NOUN: 1, 'X-NOVEL': 1 },
  chunk_distribution: { NP: 2, VP: 2, PP: 1 },
  entity_distribution: { ORG: 2, CUSTOM_REGION: 1, DATE: 1 },
  chunk_grammar: 'PP: {<IN><NN.*>+}\nNP: {<NN.*>+}\nVP: {<VB.*>+}',
}
