import { useState, type ReactNode } from 'react'
import { secondaryButton } from './AnalysisUI'

const PAGE_SIZE = 36

export function ResultList<T extends { id: number }>({ items, label, renderItem }: {
  items: readonly T[]
  label: string
  renderItem: (item: T) => ReactNode
}) {
  const [requestedPage, setPage] = useState(0)
  const lastPage = Math.max(0, Math.ceil(items.length / PAGE_SIZE) - 1)
  const page = Math.min(requestedPage, lastPage)
  const start = page * PAGE_SIZE
  const end = Math.min(start + PAGE_SIZE, items.length)

  return (
    <>
      <ol aria-label={label} className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
        {items.slice(start, end).map((item) => <li key={item.id} className="min-w-0">{renderItem(item)}</li>)}
      </ol>
      {lastPage > 0 && (
        <div className="flex flex-wrap items-center gap-3 text-sm">
          <button type="button" className={secondaryButton} disabled={page === 0} onClick={() => setPage(page - 1)}>Previous</button>
          <button type="button" className={secondaryButton} disabled={page === lastPage} onClick={() => setPage(page + 1)}>Next</button>
          <p aria-live="polite" className="text-muted">{start + 1}–{end} of {items.length}</p>
        </div>
      )}
    </>
  )
}
