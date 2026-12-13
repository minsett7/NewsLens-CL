import type { Token } from '../api/types'
import { labelFor } from '../labels'

export function TagValue({ code, labels }: { code: string; labels: Record<string, string> }) {
  const description = labelFor(labels, code)
  return (
    <>
      <span className="font-mono text-sm">{code || 'Unknown'}</span>
      {description && <span className="text-muted"> · {description}</span>}
    </>
  )
}

export function FeatureList({ features }: { features: Token['morphology'] }) {
  const entries = Object.entries(features)
  if (entries.length === 0) return <span className="text-muted">No features returned</span>
  return (
    <ul className="flex flex-wrap gap-x-3 gap-y-1.5">
      {entries.map(([name, value]) => (
        <li key={name} className="inline-flex items-baseline gap-1.5">
          <span className="rounded-md bg-mint px-2 py-0.5 font-medium text-teal-deep">{name}</span>
          {' '}{value}
        </li>
      ))}
    </ul>
  )
}

export function TeachingSegments({ decomposition, detailed = false }: {
  decomposition: Token['decomposition']
  detailed?: boolean
}) {
  if (!decomposition) return <p className="text-muted">No teaching-lexicon entry</p>
  return (
    <ul className={detailed ? 'space-y-2' : 'flex flex-wrap gap-x-3 gap-y-2'}>
      {decomposition.segments.map((segment, index) => (
        <li key={index}>
          <span className="font-mono font-semibold">{segment.text}</span>
          <span className="text-muted"> · {segment.role} · {segment.process}</span>
          {detailed && <p className="text-muted">{segment.explanation}</p>}
        </li>
      ))}
    </ul>
  )
}
