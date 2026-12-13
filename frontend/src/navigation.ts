export const modules = [
  {
    path: '/tokenization',
    title: 'Tokenization',
    presenter: 'MSP',
    description: 'Find sentence boundaries and split text into tokens.',
  },
  {
    path: '/stopwords',
    title: 'Stopword Removal',
    presenter: 'MSP',
    description: 'Compare the original text with an independently filtered view.',
  },
  {
    path: '/morphology',
    title: 'Morphological Analysis',
    presenter: 'NPM',
    description: 'Compare lemmas, stems, and grammatical features.',
  },
  {
    path: '/pos',
    title: 'POS Tagging',
    presenter: 'AMZ',
    description: 'Explore coarse and fine part-of-speech tags in context.',
  },
  {
    path: '/chunking',
    title: 'Chunking',
    presenter: 'SMW',
    description: 'Group tagged tokens into flat phrases using rules.',
  },
  {
    path: '/ner',
    title: 'Named Entity Recognition',
    presenter: 'TSND',
    description: 'Identify mentions such as organizations, places, and dates.',
  },
] as const

export const projectPages = [
  { path: '/pipeline', title: 'NLP Pipeline' },
  { path: '/about', title: 'About' },
] as const
