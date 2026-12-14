import { useEffect, useRef, useState, type ReactNode } from 'react'
import { fetchAnalysis } from '../api/client'
import type { AnalysisResponse, Sample } from '../api/types'
import {
  AnalysisContext,
  getFilterError,
  getTextError,
  stopwordEntries,
  type AnalysisDraft,
  type FilterDraft,
  type TokenSelection,
} from './analysisState'

const emptyDraft: AnalysisDraft = {
  text: '',
  sampleId: '',
  filters: { add: '', keep: '', excludeNonwords: true },
}

export function AnalysisProvider({ children }: { children: ReactNode }) {
  const [draft, setDraft] = useState(emptyDraft)
  const [completed, setCompleted] = useState<{ result: AnalysisResponse; filters: FilterDraft } | null>(null)
  const [pending, setPending] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [selection, setSelection] = useState<TokenSelection | null>(null)
  const active = useRef<AbortController | null>(null)
  const textLength = Array.from(draft.text).length
  const textError = getTextError(draft.text, textLength)
  const filterError = getFilterError(draft.filters)
  const result = completed?.result ?? null
  const stale = completed !== null && (
    completed.result.text !== draft.text ||
    completed.filters.add !== draft.filters.add ||
    completed.filters.keep !== draft.filters.keep ||
    completed.filters.excludeNonwords !== draft.filters.excludeNonwords
  )

  useEffect(() => () => {
    const request = active.current
    active.current = null
    request?.abort()
  }, [])

  function updateDraft(change: (previous: AnalysisDraft) => AnalysisDraft) {
    const request = active.current
    active.current = null
    request?.abort()
    setPending(false)
    setError(null)
    setDraft(change)
  }

  function selectSample(sample: Sample) {
    updateDraft((previous) => ({ ...previous, text: sample.text, sampleId: sample.id }))
  }

  function setText(text: string) {
    updateDraft((previous) => ({ ...previous, text, sampleId: '' }))
  }

  function setFilters(update: Partial<FilterDraft>) {
    updateDraft((previous) => ({ ...previous, filters: { ...previous.filters, ...update } }))
  }

  function selectToken(id: number | null, trigger?: HTMLButtonElement) {
    setSelection(id === null ? null : { id, trigger: trigger ?? null })
  }

  function clear() {
    updateDraft(() => emptyDraft)
    setCompleted(null)
    selectToken(null)
  }

  function openSavedAnalysis(analysis: AnalysisResponse) {
    const filters: FilterDraft = {
      add: analysis.options.add_stopwords.join(', '),
      keep: analysis.options.keep_stopwords.join(', '),
      excludeNonwords: analysis.options.exclude_nonwords,
    }
    updateDraft(() => ({ text: analysis.text, sampleId: '', filters }))
    setCompleted({ result: analysis, filters })
    selectToken(null)
  }

  async function submit() {
    if (active.current) return
    const validation = textError ?? filterError
    if (validation) {
      setError(validation)
      return
    }
    const request = new AbortController()
    active.current = request
    setPending(true)
    setError(null)
    const { text, filters } = draft
    try {
      const response = await fetchAnalysis({
        text,
        options: {
          exclude_nonwords: filters.excludeNonwords,
          add_stopwords: stopwordEntries(filters.add),
          keep_stopwords: stopwordEntries(filters.keep),
        },
      }, request.signal)
      if (active.current !== request) return
      setCompleted({ result: response, filters })
      selectToken(null)
    } catch (cause) {
      if (active.current !== request) return
      setError(cause instanceof Error ? cause.message : 'The analysis request failed.')
    } finally {
      if (active.current === request) {
        active.current = null
        setPending(false)
      }
    }
  }

  return (
    <AnalysisContext.Provider value={{
      draft, textLength, textError, filterError, result, pending, stale, error,
      selectedId: selection?.id ?? null, selection, selectToken, selectSample, setText, setFilters, openSavedAnalysis, submit, clear,
    }}>
      {children}
    </AnalysisContext.Provider>
  )
}
