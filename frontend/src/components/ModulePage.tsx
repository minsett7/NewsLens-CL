import type { ReactNode } from 'react'
import type { AnalysisResponse } from '../api/types'
import { useAnalysis } from '../state/analysisState'
import { AnalysisFeedback, NoAnalysis } from './AnalysisUI'

export function ModulePage({ title, introduction, renderResults }: {
  title: string
  introduction: ReactNode
  renderResults: (result: AnalysisResponse) => ReactNode
}) {
  const { result } = useAnalysis()
  return (
    <div className="space-y-6">
      <header>
        <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">{title}</h1>
        <div className="mt-3 max-w-2xl space-y-2 leading-relaxed text-muted">{introduction}</div>
      </header>
      <AnalysisFeedback />
      {result ? renderResults(result) : <NoAnalysis />}
    </div>
  )
}
