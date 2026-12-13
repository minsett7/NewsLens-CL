import { useId } from 'react'
import { labelFor } from '../labels'
import { TagValue } from './TokenFields'

export function CategorySummary({ title, filterLabel, counts, definitions, selection, onChange }: {
  title: string
  filterLabel: string
  counts: Record<string, number>
  definitions: Record<string, string>
  selection: string | null
  onChange: (label: string | null) => void
}) {
  const headingId = useId()
  const entries = Object.entries(counts).sort(([left, a], [right, b]) => b - a || left.localeCompare(right))
  if (entries.length === 0) return null
  const total = entries.reduce((sum, [, count]) => sum + count, 0)

  return (
    <section aria-labelledby={headingId} className="space-y-4 rounded-xl border border-line bg-white p-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <h2 id={headingId} className="text-xl font-semibold">{title}</h2>
        <label className="w-full text-sm font-semibold sm:max-w-xs">
          {filterLabel}
          <select
            value={selection === null ? '' : 'tag:' + selection}
            onChange={({ currentTarget }) => onChange(currentTarget.value === '' ? null : currentTarget.value.slice(4))}
            className="mt-1 block min-h-11 w-full rounded-lg border border-line bg-paper px-3"
          >
            <option value="">All categories</option>
            {entries.map(([code, count]) => (
              <option key={code} value={'tag:' + code}>
                {code || 'Unknown'}{labelFor(definitions, code) ? ' · ' + labelFor(definitions, code) : ''} ({count})
              </option>
            ))}
          </select>
        </label>
      </div>
      <dl className="grid gap-x-6 gap-y-2 sm:grid-cols-2 xl:grid-cols-3">
        {entries.map(([code, count]) => (
          <div key={code} className="rounded-lg bg-paper px-3 py-2 text-sm">
            <div className="flex items-baseline justify-between gap-3">
              <dt className="wrap-anywhere"><TagValue code={code} labels={definitions} /></dt>
              <dd className="font-semibold tabular-nums">{count}</dd>
            </div>
            <div aria-hidden="true" className="mt-1.5 h-1 overflow-hidden rounded-full bg-line">
              <div className="h-full rounded-full bg-teal-deep" style={{ width: (total ? count / total * 100 : 0) + '%' }} />
            </div>
          </div>
        ))}
      </dl>
    </section>
  )
}
