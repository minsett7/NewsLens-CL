import { createContext, useContext } from 'react'
import type { AnalysisResponse, Sample } from '../api/types'

export interface FilterDraft {
  add: string
  keep: string
  excludeNonwords: boolean
}

export interface AnalysisDraft {
  text: string
  sampleId: string
  filters: FilterDraft
}

export interface TokenSelection {
  id: number
  trigger: HTMLButtonElement | null
}

export const TEXT_LIMIT = 10_000

/* eslint-disable no-control-regex -- Match the whitespace recognized by Python str.strip and str.isspace. */
const surroundingWhitespace = /^[\p{White_Space}\u001c-\u001f]+|[\p{White_Space}\u001c-\u001f]+$/gu
const whitespace = /[\p{White_Space}\u001c-\u001f]/u
/* eslint-enable no-control-regex */
const trim = (value: string) => value.replace(surroundingWhitespace, '')

export function getTextError(text: string, length: number): string | null {
  if (length > TEXT_LIMIT) return 'Use 10,000 Unicode characters or fewer.'
  if (trim(text).length === 0) return 'Enter a headline or article to analyze.'
  return null
}

export function stopwordEntries(value: string): string[] {
  return value.split(/[,\n]/u).map(trim).filter(Boolean)
}

export function getFilterError(filters: FilterDraft): string | null {
  for (const entries of [stopwordEntries(filters.add), stopwordEntries(filters.keep)]) {
    if (entries.length > 50) return 'Use at most 50 entries in each stopword list.'
    if (entries.some((entry) => whitespace.test(entry) || Array.from(entry).length > 50)) {
      return 'Use single entries of up to 50 characters, separated by commas or new lines.'
    }
  }
  return null
}

interface AnalysisState {
  draft: AnalysisDraft
  textLength: number
  textError: string | null
  filterError: string | null
  result: AnalysisResponse | null
  pending: boolean
  stale: boolean
  error: string | null
  selectedId: number | null
  selection: TokenSelection | null
  selectToken: (id: number | null, trigger?: HTMLButtonElement) => void
  selectSample: (sample: Sample) => void
  setText: (text: string) => void
  setFilters: (update: Partial<FilterDraft>) => void
  openSavedAnalysis: (analysis: AnalysisResponse) => void
  submit: () => Promise<void>
  clear: () => void
}

export const AnalysisContext = createContext<AnalysisState | null>(null)

export function useAnalysis(): AnalysisState {
  const state = useContext(AnalysisContext)
  if (!state) throw new Error('AnalysisProvider is required.')
  return state
}
