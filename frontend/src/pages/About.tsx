import { Link } from 'react-router-dom'
import { ModelStatus } from '../components/ModelStatus'
import { useAnalysis } from '../state/analysisState'

export function About() {
  const { result } = useAnalysis()
  const metadata = result?.metadata

  return (
    <div className="space-y-6">
      <header>
        <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">About</h1>
        <p className="mt-3 max-w-2xl leading-relaxed text-muted">
          NewsLens is a five-person computational linguistics classroom project. It uses fictional news examples
          and user-supplied English text to demonstrate how words, phrases, and mentions are annotated.
        </p>
      </header>

      <section aria-labelledby="methods-heading" className="space-y-3 rounded-xl border border-line bg-white p-5 sm:p-6">
        <h2 id="methods-heading" className="text-xl font-semibold">Tools and methods</h2>
        <dl className="grid gap-4 leading-relaxed sm:grid-cols-2">
          <div>
            <dt className="font-semibold">React, TypeScript, and Tailwind CSS</dt>
            <dd className="mt-1 text-sm text-muted">The browser interface shows each annotation layer and connects them through the Word Inspector.</dd>
          </div>
          <div>
            <dt className="font-semibold">Python and FastAPI</dt>
            <dd className="mt-1 text-sm text-muted">The local API validates the article and returns a shared response for all six modules.</dd>
          </div>
          <div>
            <dt className="font-semibold">spaCy English model</dt>
            <dd className="mt-1 text-sm text-muted">Supplies tokenization, sentence boundaries, stopword flags, lemmas, grammatical features, POS tags, and entities.</dd>
          </div>
          <div>
            <dt className="font-semibold">NLTK and a teaching lexicon</dt>
            <dd className="mt-1 text-sm text-muted">NLTK supplies Porter stemming and rule-based chunking. A small curated lexicon illustrates selected morphemes.</dd>
          </div>
        </dl>
        <Link to="/pipeline" className="inline-block text-sm font-semibold text-teal-deep underline">Explore the NLP pipeline</Link>
      </section>

      <section aria-labelledby="limitations-heading" className="space-y-2 rounded-xl border border-line bg-white p-5 sm:p-6">
        <h2 id="limitations-heading" className="text-xl font-semibold">Limitations</h2>
        <ul className="list-disc space-y-1 pl-5 leading-relaxed text-muted">
          <li>NewsLens is designed for English. Model predictions can vary with the text and context.</li>
          <li>Stopword filtering can change meaning, especially when it removes negation.</li>
          <li>Chunk rules only match shallow phrases, and morpheme examples cover a limited teaching vocabulary.</li>
          <li>The results annotate language. Assessing a news claim requires evidence beyond the article’s wording.</li>
        </ul>
      </section>

      {metadata ? (
        <section aria-labelledby="versions-heading" className="space-y-3 rounded-xl border border-line bg-white p-5 sm:p-6">
          <h2 id="versions-heading" className="text-xl font-semibold">Versions from this analysis</h2>
          <dl className="grid gap-3 sm:grid-cols-3">
            <div><dt className="text-sm text-muted">English model</dt><dd className="wrap-anywhere font-semibold">{metadata.model} {metadata.model_version}</dd></div>
            <div><dt className="text-sm text-muted">spaCy</dt><dd className="font-semibold">{metadata.spacy_version}</dd></div>
            <div><dt className="text-sm text-muted">NLTK</dt><dd className="font-semibold">{metadata.nltk_version}</dd></div>
          </dl>
        </section>
      ) : <ModelStatus />}
    </div>
  )
}
