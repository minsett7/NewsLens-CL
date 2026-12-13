export const coarseTags: Record<string, string> = {
  ADJ: 'Adjective', ADP: 'Adposition', ADV: 'Adverb', AUX: 'Auxiliary verb',
  CCONJ: 'Coordinating conjunction', DET: 'Determiner', INTJ: 'Interjection',
  NOUN: 'Common noun', NUM: 'Numeral', PART: 'Particle', PRON: 'Pronoun',
  PROPN: 'Proper noun', PUNCT: 'Punctuation', SCONJ: 'Subordinating conjunction',
  SPACE: 'Whitespace', SYM: 'Symbol', VERB: 'Verb', X: 'Other',
}

export const fineTags: Record<string, string> = {
  AFX: 'Affix', CC: 'Coordinating conjunction', CD: 'Cardinal number',
  DT: 'Determiner', EX: 'Existential there', FW: 'Foreign word',
  HYPH: 'Hyphen', IN: 'Preposition or subordinating conjunction',
  JJ: 'Adjective', JJR: 'Comparative adjective', JJS: 'Superlative adjective',
  LS: 'List item marker', MD: 'Modal verb', NN: 'Singular or mass noun',
  NNS: 'Plural noun', NNP: 'Singular proper noun', NNPS: 'Plural proper noun',
  PDT: 'Predeterminer', POS: 'Possessive ending', PRP: 'Personal pronoun',
  'PRP$': 'Possessive pronoun', RB: 'Adverb', RBR: 'Comparative adverb',
  RBS: 'Superlative adverb', RP: 'Particle', SYM: 'Symbol', TO: 'Infinitival to',
  UH: 'Interjection', VB: 'Base-form verb', VBD: 'Past-tense verb',
  VBG: 'Gerund or present participle', VBN: 'Past participle',
  VBP: 'Non-third-person singular present verb', VBZ: 'Third-person singular present verb',
  WDT: 'Wh-determiner', WP: 'Wh-pronoun', 'WP$': 'Possessive wh-pronoun',
  WRB: 'Wh-adverb', ADD: 'Email address', GW: 'Word joined to another word',
  NFP: 'Nonstandard punctuation', XX: 'Unknown tag', _SP: 'Whitespace',
  '$': 'Currency symbol', '#': 'Number sign', '``': 'Opening quotation mark',
  "''": 'Closing quotation mark', ',': 'Comma', '.': 'Sentence-ending punctuation',
  ':': 'Colon or other punctuation', '-LRB-': 'Opening bracket', '-RRB-': 'Closing bracket',
}

export const entityLabels: Record<string, string> = {
  CARDINAL: 'Cardinal number', DATE: 'Date or period', EVENT: 'Named event',
  FAC: 'Building or facility', GPE: 'Country, city, or state', LANGUAGE: 'Language',
  LAW: 'Named law', LOC: 'Geographic location', MONEY: 'Monetary amount',
  NORP: 'Nationality, religious group, or political group', ORDINAL: 'Ordinal number',
  ORG: 'Organization', PERCENT: 'Percentage', PERSON: 'Person', PRODUCT: 'Product',
  QUANTITY: 'Measurement', TIME: 'Time expression within a day', WORK_OF_ART: 'Title of a creative work',
}

export const chunkLabels: Record<string, string> = {
  NP: 'Noun phrase',
  VP: 'Verb phrase',
  PP: 'Prepositional phrase',
}

export function labelFor(labels: Record<string, string>, code: string): string | undefined {
  return Object.hasOwn(labels, code) ? labels[code] : undefined
}
