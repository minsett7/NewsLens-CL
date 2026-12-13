import { useState, type ReactNode } from 'react'
import { secondaryButton } from './AnalysisUI'

const PAGE_SIZE = 36

function usePage<T>(items: readonly T[]) {
  const [requestedPage, setPage] = useState(0)
  const lastPage = Math.max(0, Math.ceil(items.length / PAGE_SIZE) - 1)
  const page = Math.min(requestedPage, lastPage)
  const start = page * PAGE_SIZE
  const end = Math.min(start + PAGE_SIZE, items.length)
  return { rows: items.slice(start, end), page, lastPage, start, end, total: items.length, setPage }
}

function PageControls({ page, lastPage, start, end, total, setPage }: Omit<ReturnType<typeof usePage>, 'rows'>) {
  if (lastPage === 0) return null
  return (
    <div className="flex flex-wrap items-center gap-3 text-sm">
      <button type="button" className={secondaryButton} disabled={page === 0} onClick={() => setPage(page - 1)}>Previous</button>
      <button type="button" className={secondaryButton} disabled={page === lastPage} onClick={() => setPage(page + 1)}>Next</button>
      <p aria-live="polite" className="text-muted">{start + 1}–{end} of {total}</p>
    </div>
  )
}

export function ResultList<T extends { id: number }>({ items, label, renderItem }: {
  items: readonly T[]
  label: string
  renderItem: (item: T) => ReactNode
}) {
  const { rows, ...paging } = usePage(items)

  return (
    <>
      <ol aria-label={label} className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
        {rows.map((item) => <li key={item.id} className="min-w-0">{renderItem(item)}</li>)}
      </ol>
      <PageControls {...paging} />
    </>
  )
}

export function ResultTable<T extends { id: number }>({ items, label, columns }: {
  items: readonly T[]
  label: string
  columns: { label: string; cell: (item: T) => ReactNode }[]
}) {
  const { rows, ...paging } = usePage(items)
  return (
    <div className="space-y-3">
      <div role="region" aria-label={label + ' scroll area'} tabIndex={0} className="overflow-x-auto rounded-xl border border-line bg-white">
        <table aria-label={label} className="w-full min-w-lg text-left text-sm">
          <thead className="border-b border-line bg-paper">
            <tr>{columns.map(({ label: heading }) => <th key={heading} scope="col" className="px-4 py-3 font-semibold">{heading}</th>)}</tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr key={row.id} className="border-b border-line last:border-0">
                {columns.map(({ label: heading, cell }) => (
                  <td key={heading} className="max-w-80 px-4 py-3 align-top wrap-anywhere">{cell(row)}</td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <PageControls {...paging} />
    </div>
  )
}
