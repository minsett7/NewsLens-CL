export const modules = [
  {
    path: '/tokenization',
    title: 'Tokenization',
    description: 'Find sentence boundaries and split text into tokens.',
  },
  {
    path: '/stopwords',
    title: 'Stopword Removal',
    description: 'Compare the original text with an independently filtered view.',
  },
  {
    path: '/morphology',
    title: 'Morphological Analysis',
    description: 'Compare lemmas, stems, and grammatical features.',
  },
  {
    path: '/pos',
    title: 'POS Tagging',
    description: 'Explore coarse and fine part-of-speech tags in context.',
  },
  {
    path: '/chunking',
    title: 'Chunking',
    description: 'Group tagged tokens into flat phrases using rules.',
  },
  {
    path: '/ner',
    title: 'Named Entity Recognition',
    description: 'Identify mentions such as organizations, places, and dates.',
  },
] as const

export const projectPages = [
  { path: '/library', title: 'Article Library' },
  { path: '/pipeline', title: 'NLP Pipeline' },
  { path: '/about', title: 'About' },
] as const
