import { useEffect, useState } from 'react'
import { fetchSamples } from '../api/client'
import type { Sample } from '../api/types'
import { useAnalysis } from '../state/analysisState'

export function SamplePicker() {
  const { draft, selectSample } = useAnalysis()
  const [samples, setSamples] = useState<Sample[] | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [attempt, setAttempt] = useState(0)

  useEffect(() => {
    const request = new AbortController()
    void fetchSamples(request.signal).then((articles) => {
      if (!request.signal.aborted) setSamples(articles)
    }).catch((cause: unknown) => {
      if (!request.signal.aborted) {
        setError(cause instanceof Error ? cause.message : 'Could not load the sample articles.')
      }
    })
    return () => request.abort()
  }, [attempt])

  return (
    <div className="min-w-0 sm:max-w-sm">
      <label htmlFor="sample-article" className="block text-sm font-semibold">Fictional sample</label>
      <select
        id="sample-article"
        className="mt-1 block min-h-11 w-full rounded-lg border border-line bg-white px-3 text-sm disabled:bg-paper"
        value={draft.sampleId}
        disabled={!samples?.length}
        onChange={(event) => {
          const sample = samples?.find((article) => article.id === event.currentTarget.value)
          if (sample) selectSample(sample)
        }}
      >
        <option value="" disabled>
          {error ? 'Samples unavailable' : samples ? 'Choose an example' : 'Loading samples…'}
        </option>
        {samples?.map((sample) => (
          <option key={sample.id} value={sample.id}>{sample.category} · {sample.title}</option>
        ))}
      </select>
      {error && (
        <div className="mt-2 text-sm">
          <p role="status" className="text-muted">{error}</p>
          <button
            type="button"
            className="min-h-10 cursor-pointer font-semibold text-teal-deep underline"
            onClick={() => {
              setError(null)
              setAttempt((previous) => previous + 1)
            }}
          >
            Retry loading samples
          </button>
        </div>
      )}
    </div>
  )
}
