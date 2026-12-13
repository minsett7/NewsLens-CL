import { useEffect, useState } from 'react'
import { fetchHealth } from '../api/health'

export function ModelStatus() {
  const [message, setMessage] = useState('Checking the local API…')

  useEffect(() => {
    const request = new AbortController()
    let active = true
    const timeout = window.setTimeout(() => request.abort(), 5000)

    void fetchHealth(request.signal)
      .then((result) => {
        if (!active) return
        setMessage('error' in result
          ? result.error.message
          : `Ready · ${result.model} ${result.model_version}`)
      })
      .catch(() => {
        if (!active) return
        setMessage('The local API did not respond. Start the backend on port 8000 and reload this page.')
      })
      .finally(() => window.clearTimeout(timeout))

    return () => {
      active = false
      window.clearTimeout(timeout)
      request.abort()
    }
  }, [])

  return (
    <section aria-labelledby="model-heading" className="rounded-xl border border-line bg-white px-5 py-4">
      <h2 id="model-heading" className="font-semibold">Local model</h2>
      <p role="status" className="mt-1 text-sm leading-relaxed text-muted">{message}</p>
    </section>
  )
}
