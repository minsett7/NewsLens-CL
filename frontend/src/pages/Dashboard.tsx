import { Link } from 'react-router-dom'
import { AnalysisFeedback, MetricGrid, primaryButton, secondaryButton } from '../components/AnalysisUI'
import { ModelStatus } from '../components/ModelStatus'
import { SamplePicker } from '../components/SamplePicker'
import { modules } from '../navigation'
import { TEXT_LIMIT, useAnalysis } from '../state/analysisState'

export function Dashboard() {
  const { draft, textLength, textError, filterError, result, pending, stale, setText, clear, submit } = useAnalysis()
  const stats = result?.stats
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">News analysis dashboard</h1>
        <p className="mt-3 max-w-3xl leading-relaxed text-muted">
          Analyze an English headline or article and explore six kinds of linguistic annotations from the same result.
        </p>
        <Link to="/library" className="mt-3 inline-block font-semibold text-teal-deep underline">Upload or search saved articles</Link>
      </div>

      <section aria-labelledby="article-heading" className="rounded-xl border border-line bg-white p-5 sm:p-6">
        <h2 id="article-heading" className="text-xl font-semibold tracking-tight">Article input</h2>
        <form className="mt-4 space-y-4" onSubmit={(event) => { event.preventDefault(); void submit() }}>
          <SamplePicker />
          <div>
            <label htmlFor="article-text" className="block text-sm font-semibold">Article text</label>
            <textarea
              id="article-text"
              rows={5}
              value={draft.text}
              onChange={(event) => setText(event.currentTarget.value)}
              placeholder="Paste a headline, sentence, or article."
              aria-describedby="article-count"
              aria-invalid={Boolean(draft.text && textError)}
              className="mt-1 block w-full resize-y rounded-lg border border-line bg-paper p-3 leading-relaxed placeholder:text-muted"
            />
            <div className="mt-2 flex flex-wrap justify-between gap-x-4 gap-y-1 text-sm">
              <p id="article-count" className="text-muted">{textLength.toLocaleString('en-US')} / {TEXT_LIMIT.toLocaleString('en-US')} characters</p>
              {draft.text && textError && <p role="alert" className="text-red-900">{textError}</p>}
            </div>
          </div>
          {filterError && <p role="alert" className="text-sm text-red-900">{filterError} Edit the filters on the <Link to="/stopwords" className="underline">Stopword Removal page</Link>.</p>}
          <div className="flex flex-wrap items-center gap-3">
            <button type="submit" disabled={pending || Boolean(textError || filterError)} className={primaryButton}>
              {pending ? 'Analyzing…' : 'Analyze'}
            </button>
            <button type="button" onClick={clear} className={secondaryButton}>Clear</button>
            <p role="status" className="text-sm">
              {result && !stale && !pending && (
                <a href="#summary-heading" className="font-semibold text-teal-deep underline">View analysis summary</a>
              )}
            </p>
          </div>
          <AnalysisFeedback />
        </form>
      </section>

      {stats && (
        <section aria-labelledby="summary-heading" className="space-y-3">
          <h2 id="summary-heading" tabIndex={-1} className="text-xl font-semibold tracking-tight">Analysis summary</h2>
          <MetricGrid values={[
            { label: 'Tokens', value: stats.total_tokens },
            { label: 'Word tokens', value: stats.word_tokens },
            { label: 'Sentences', value: stats.sentence_count },
            { label: 'Stopwords', value: stats.stopword_count },
            { label: 'Chunks', value: stats.chunk_count },
            { label: 'Entity spans', value: stats.entity_count },
          ]} />
        </section>
      )}

      <section aria-labelledby="modules-heading">
        <h2 id="modules-heading" className="text-xl font-semibold tracking-tight">NLP modules</h2>
        <ul className="mt-4 grid gap-3 lg:grid-cols-2">
          {modules.map(({ path, title, description }) => (
            <li key={path}>
              <Link to={path} className="group block h-full rounded-xl border border-line bg-white p-5 hover:border-teal-deep">
                <h3 className="font-semibold group-hover:text-teal-deep">{title}</h3>
                <p className="mt-1 text-sm leading-relaxed text-muted">{description}</p>
              </Link>
            </li>
          ))}
        </ul>
      </section>
      <ModelStatus />
    </div>
  )
}
