import { useMemo } from 'react'
import type { AnalysisResponse, Token } from '../api/types'
import {
  AnalysisFeedback, MetricGrid, NoAnalysis, primaryButton,
} from '../components/AnalysisUI'
import { AnnotationLegend, ArticleAnnotations, filterStyles } from '../components/ArticleAnnotations'
import { ResultList } from '../components/ResultList'
import { WordInspector } from '../components/WordInspector'
import { useAnalysis } from '../state/analysisState'

const filterInput = 'mt-1 block w-full resize-y rounded-lg border border-line bg-paper p-3 text-sm'

function FilterForm() {
  const { draft, textError, filterError, pending, setFilters, submit } = useAnalysis()
  return (
    <section aria-labelledby="filter-heading" className="rounded-xl border border-line bg-white p-5">
      <h2 id="filter-heading" className="text-xl font-semibold">Filter settings</h2>
      <form className="mt-3 space-y-4" onSubmit={(event) => { event.preventDefault(); void submit() }}>
        <p id="filter-help" className="text-sm leading-relaxed text-muted">
          Separate entries with commas or new lines. Keep overrides both the default stopword list and additions.
        </p>
        <div className="grid gap-4 sm:grid-cols-2">
          <label className="block min-w-0 text-sm font-semibold">
            Add stopwords
            <textarea value={draft.filters.add} onChange={(event) => setFilters({ add: event.currentTarget.value })}
              className={filterInput} aria-describedby="filter-help" rows={2} />
          </label>
          <label className="block min-w-0 text-sm font-semibold">
            Keep words
            <textarea value={draft.filters.keep} onChange={(event) => setFilters({ keep: event.currentTarget.value })}
              className={filterInput} aria-describedby="filter-help" rows={2} />
          </label>
        </div>
        <label className="flex min-h-11 items-center gap-2 text-sm">
          <input
            type="checkbox"
            checked={draft.filters.excludeNonwords}
            onChange={(event) => setFilters({ excludeNonwords: event.currentTarget.checked })}
            className="size-4 accent-teal-deep"
          />
          Exclude punctuation and symbols
        </label>
        {filterError && <p role="alert" className="text-sm text-red-900">{filterError}</p>}
        {draft.text && textError && <p role="alert" className="text-sm text-red-900">{textError}</p>}
        <button type="submit" disabled={pending || Boolean(textError || filterError)} className={primaryButton}>
          {pending ? 'Analyzing…' : 'Apply filters'}
        </button>
      </form>
    </section>
  )
}

function StopwordResults({ result }: { result: AnalysisResponse }) {
  const { selectedId, selectToken } = useAnalysis()
  const { marked, removed, excluded, excludedPunctuation } = useMemo(() => {
    const removed = new Set(result.stopwords.removed_stopword_token_ids)
    const excluded = new Set(result.stopwords.excluded_nonword_token_ids)
    const marked = result.tokens.filter(({ id }) => removed.has(id) || excluded.has(id))
    const excludedPunctuation = marked.filter((token) => excluded.has(token.id) && token.kind === 'punctuation').length
    return { marked, removed, excluded, excludedPunctuation }
  }, [result])

  function styleToken(token: Token) {
    if (removed.has(token.id)) return filterStyles.removed
    if (excluded.has(token.id)) return filterStyles.excluded
    return filterStyles.kept
  }

  function reason(token: Token) {
    if (removed.has(token.id)) return token.is_stop_default ? 'Default stopword' : 'Custom stopword'
    return token.kind === 'punctuation' ? 'Excluded punctuation' : 'Excluded symbol or other token'
  }

  return (
    <>
      <MetricGrid values={[
        { label: 'Word tokens', value: result.stats.word_tokens },
        { label: 'Stopwords removed', value: result.stats.stopword_count },
        { label: 'Share of word tokens', value: result.stopwords.removed_percentage.toLocaleString('en-US', { maximumFractionDigits: 2 }) + '%' },
        { label: 'Punctuation excluded', value: excludedPunctuation },
        { label: 'Symbols or other excluded', value: result.stats.excluded_nonword_count - excludedPunctuation },
        { label: 'Tokens retained', value: result.stats.retained_token_count },
      ]} />
      <section aria-labelledby="filter-comparison-heading" className="space-y-3">
        <h2 id="filter-comparison-heading" className="text-xl font-semibold">Before and after</h2>
        <AnnotationLegend styles={Object.values(filterStyles)} />
        <div className="grid gap-4 xl:grid-cols-2">
          <div className="min-w-0 space-y-2">
            <h3 className="text-sm font-semibold">Original article</h3>
            <ArticleAnnotations text={result.text} tokens={result.tokens} styleToken={styleToken} />
          </div>
          <div className="min-w-0 space-y-2">
            <h3 className="text-sm font-semibold">Filtered text</h3>
            <div role="group" aria-label="Filtered text" className="wrap-anywhere rounded-lg border border-line bg-white p-4 leading-8 whitespace-pre-wrap">
              {result.stopwords.filtered_text || 'No tokens remain after filtering.'}
            </div>
          </div>
        </div>
        <WordInspector />
        <p className="text-sm leading-relaxed text-muted">The filtered view joins retained tokens with single spaces. Percent removed uses the number of word tokens.</p>
      </section>
      <section aria-labelledby="removed-tokens-heading" className="space-y-3">
        <h2 id="removed-tokens-heading" className="text-xl font-semibold">Removed and excluded tokens</h2>
        {marked.length === 0 ? <p className="text-sm text-muted">This analysis retained every token.</p> : (
          <ResultList items={marked} label="Removed and excluded tokens" renderItem={(token) => (
            <button type="button" aria-pressed={selectedId === token.id} onClick={(event) => selectToken(token.id, event.currentTarget)}
              className="block h-full w-full cursor-pointer rounded-xl border border-line bg-white p-4 text-left hover:border-teal-deep aria-pressed:border-teal-deep aria-pressed:bg-mint/45">
              <span className="block wrap-anywhere font-semibold">{token.text}</span>
              <span className="mt-1 block text-sm text-muted">{reason(token)} · Token {token.id}</span>
            </button>
          )} />
        )}
      </section>
    </>
  )
}

export function Stopwords() {
  const { result } = useAnalysis()
  return (
    <div className="space-y-6">
      <header>
        <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">Stopword Removal</h1>
        <p className="mt-3 max-w-2xl leading-relaxed text-muted">
          Removing common words can help surface terms for search or counting. NewsLens starts with
          spaCy’s English stopword flags and applies your Add and Keep settings in a separate view.
        </p>
        <p className="mt-2 max-w-2xl text-sm leading-relaxed text-muted">
          Filtering can alter meaning. Removing “not” from “The company did not approve the plan” removes the negation.
        </p>
      </header>
      <FilterForm />
      <AnalysisFeedback />
      {result ? <StopwordResults result={result} /> : <NoAnalysis />}
    </div>
  )
}
