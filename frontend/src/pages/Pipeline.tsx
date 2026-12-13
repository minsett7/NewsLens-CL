import { useId } from 'react'
import { Link } from 'react-router-dom'
import { AnalysisFeedback } from '../components/AnalysisUI'
import { modules } from '../navigation'
import { useAnalysis } from '../state/analysisState'

function count(value: number, unit: string) {
  return value + ' ' + unit + (value === 1 ? '' : 's')
}

function PipelineLink({ path, method, output }: {
  path: (typeof modules)[number]['path']
  method: string
  output?: string
}) {
  const descriptionId = useId()
  const module = modules.find((entry) => entry.path === path)
  if (!module) return null

  return (
    <Link
      to={path}
      aria-label={module.title}
      aria-describedby={descriptionId}
      className="flex h-full min-w-0 flex-col gap-1 rounded-xl border border-line bg-white px-4 py-3 hover:border-teal-deep hover:bg-mint/25"
    >
      <span className="font-semibold text-teal-deep underline underline-offset-4">{module.title}</span>
      <span id={descriptionId} className="block text-sm leading-relaxed">
        <span className="text-muted">{method}</span>
        {output !== undefined && <span className="mt-1 block font-semibold tabular-nums">{output}</span>}
      </span>
    </Link>
  )
}

export function Pipeline() {
  const { result } = useAnalysis()
  const stats = result?.stats

  return (
    <div className="space-y-5">
      <header>
        <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">NLP Pipeline</h1>
        <p className="mt-3 max-w-4xl leading-relaxed text-muted">
          One spaCy document supplies all six views. Select a module to inspect the shared result.
        </p>
      </header>
      <AnalysisFeedback />
      <figure aria-labelledby="analysis-flow" className="space-y-3 rounded-2xl border border-line bg-paper p-4 sm:p-6">
        <figcaption id="analysis-flow" className="text-xl font-semibold">How the modules share data</figcaption>
        <div className="grid items-center justify-center gap-2 text-center sm:grid-flow-col sm:auto-cols-max sm:gap-4">
          <span className="rounded-xl border border-line bg-white px-5 py-3 font-semibold">Original article</span>
          <span className="text-lg font-semibold text-teal-deep" aria-hidden="true">
            <span className="sm:hidden">↓</span><span className="hidden sm:inline">→</span>
          </span>
          <span className="rounded-xl bg-navy px-5 py-3 font-semibold text-white">spaCy document</span>
        </div>
        <p className="flex items-center gap-3 text-sm font-semibold text-muted before:h-px before:flex-1 before:bg-line after:h-px after:flex-1 after:bg-line">
          Branches from the same document
        </p>
        <ul aria-label="Document branches" className="grid items-start gap-3 sm:grid-cols-2 xl:grid-cols-4">
          <li className="grid min-w-0">
            <PipelineLink path="/tokenization" method="Finds token and sentence boundaries."
              output={stats && count(stats.total_tokens, 'token') + ' · ' + count(stats.sentence_count, 'sentence')} />
            <span aria-hidden="true" className="my-1 text-center font-semibold text-teal-deep">↓</span>
            <PipelineLink path="/stopwords" method="Builds an independent filtered view from the token stopword flags."
              output={stats && count(stats.stopword_count, 'stopword') + ' removed'} />
          </li>
          <li className="min-w-0">
            <PipelineLink path="/morphology" method="Shows lemmas, grammatical features, Porter stems, and teaching examples."
              output={result ? count(result.tokens.filter(({ lemma }) => lemma !== null).length, 'lemma annotation') : undefined} />
          </li>
          <li className="grid min-w-0">
            <PipelineLink path="/pos" method="Reads each token’s coarse and fine part-of-speech tags."
              output={stats && count(stats.total_tokens, 'token') + ' in the tag table'} />
            <span aria-hidden="true" className="my-1 text-center font-semibold text-teal-deep">↓</span>
            <PipelineLink path="/chunking" method="Applies phrase rules to the fine POS tags one sentence at a time."
              output={stats && count(stats.chunk_count, 'chunk')} />
          </li>
          <li className="min-w-0">
            <PipelineLink path="/ner" method="Reads the model’s entity spans from the original text."
              output={stats && count(stats.entity_count, 'entity mention')} />
          </li>
        </ul>
        {!result && <Link to="/" className="inline-block text-sm font-semibold text-teal-deep underline">Analyze an article to see counts</Link>}
      </figure>
      <section aria-labelledby="component-order" className="space-y-3 rounded-xl border border-line bg-white p-5 sm:p-6">
        <h2 id="component-order" className="text-xl font-semibold">Installed spaCy component order</h2>
        {result ? (
          <>
            <p className="text-sm text-muted">{result.metadata.model} {result.metadata.model_version}</p>
            <p className="text-sm text-muted">The tokenizer creates the document before these components run.</p>
            <ol aria-label="Model components in order" className="flex flex-wrap gap-x-2 gap-y-3">
              {result.metadata.pipeline.map((component, index) => (
                <li key={component} className="flex items-center gap-2">
                  <code className="rounded-md bg-mint px-2 py-1 text-sm text-teal-deep">{component}</code>
                  {index < result.metadata.pipeline.length - 1 && <span aria-hidden="true" className="text-muted">→</span>}
                </li>
              ))}
            </ol>
          </>
        ) : <p className="text-sm text-muted">The installed model reports its component order with each analysis.</p>}
      </section>
    </div>
  )
}
