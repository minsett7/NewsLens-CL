import { Link } from 'react-router-dom'
import type { TokenKind } from '../api/types'
import { useAnalysis } from '../state/analysisState'

export const primaryButton = 'min-h-11 cursor-pointer rounded-lg bg-teal-deep px-5 py-2 text-sm font-semibold text-white hover:bg-navy disabled:cursor-not-allowed disabled:bg-line disabled:text-muted'
export const secondaryButton = 'min-h-11 cursor-pointer rounded-lg border border-line bg-white px-4 py-2 text-sm font-semibold text-ink hover:bg-paper disabled:cursor-not-allowed disabled:text-muted'

export const tokenKindLabel: Record<TokenKind, string> = {
  word: 'Word',
  punctuation: 'Punctuation',
  other: 'Symbol or other',
}

export function MetricGrid({ values }: { values: { label: string; value: number | string }[] }) {
  return (
    <dl className="grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-6">
      {values.map(({ label, value }) => (
        <div key={label} className="flex min-w-0 flex-col-reverse justify-end gap-1 rounded-xl border border-line bg-white px-4 py-3">
          <dt className="text-sm leading-snug text-muted">{label}</dt>
          <dd className="text-2xl font-semibold tracking-tight tabular-nums">{value}</dd>
        </div>
      ))}
    </dl>
  )
}

export function AnalysisFeedback() {
  const { pending, stale, error, result } = useAnalysis()
  const status = pending
    ? (result ? 'Analyzing the draft. Showing the previous analysis.' : 'Analyzing the article…')
    : stale
      ? 'Draft or filter settings changed. Showing the previous analysis.'
      : null

  return (
    <>
      {status && <p role="status" className="rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-950">{status}</p>}
      {error && <p role="alert" className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-900">{error}</p>}
    </>
  )
}

export function NoAnalysis() {
  return (
    <div className="rounded-xl border border-line bg-white p-5">
      <h2 className="font-semibold">Analyze an article to see results</h2>
      <Link to="/" className="mt-2 inline-block text-sm font-semibold text-teal-deep underline">Open the dashboard</Link>
    </div>
  )
}

export function SelectedToken() {
  const { result, selectedId, selectToken } = useAnalysis()
  const token = selectedId === null ? undefined : result?.tokens.find(({ id }) => id === selectedId)
  if (!token) return null

  return (
    <section aria-label="Selected token" className="flex flex-wrap items-start justify-between gap-3 rounded-xl border border-teal-deep/30 bg-mint/45 px-4 py-3">
      <p role="status" className="min-w-0 flex-1 text-sm">
        <strong className="wrap-anywhere whitespace-pre-wrap">{token.text}</strong>
        {' · '}{tokenKindLabel[token.kind]}{' · Token '}{token.id}
        {' · Offset ['}{token.start}{', '}{token.end}{')'}
      </p>
      <button type="button" onClick={() => selectToken(null)} className="cursor-pointer text-sm font-semibold text-teal-deep underline">
        Clear selection
      </button>
    </section>
  )
}
