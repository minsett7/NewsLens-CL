import { Fragment, useMemo } from 'react'
import type { LabeledSpan, Token, TokenKind } from '../api/types'
import { useAnalysis } from '../state/analysisState'
import { tokenKindLabel } from './AnalysisUI'

const tones = {
  word: 'bg-mint/70 underline decoration-teal-deep/60',
  punctuation: 'bg-amber-100 underline decoration-amber-800 decoration-dotted',
  other: 'bg-slate-100 underline decoration-slate-700 decoration-double',
  kept: 'underline decoration-teal-deep/50',
  removed: 'bg-rose-100 text-rose-950 line-through decoration-rose-700',
  excluded: 'bg-slate-200 underline decoration-slate-700 decoration-dashed',
} as const

interface AnnotationStyle {
  tone: keyof typeof tones
  label: string
}

export const tokenStyles: Record<TokenKind, AnnotationStyle> = {
  word: { tone: 'word', label: tokenKindLabel.word },
  punctuation: { tone: 'punctuation', label: tokenKindLabel.punctuation },
  other: { tone: 'other', label: tokenKindLabel.other },
}

export const filterStyles = {
  kept: { tone: 'kept', label: 'Retained' },
  removed: { tone: 'removed', label: 'Removed stopword' },
  excluded: { tone: 'excluded', label: 'Excluded punctuation or symbol' },
} satisfies Record<string, AnnotationStyle>

type GroupedSpans = { kind: 'chunk' | 'entity'; spans: readonly LabeledSpan[] }

interface Passage {
  start: number
  span?: LabeledSpan
  parts: { gap: string; text: string; token: Token }[]
  tail: string
}

function splitPassages(text: string, tokens: readonly Token[], spans: readonly LabeledSpan[]): Passage[] {
  const points = Array.from(text)
  const passages: Passage[] = []
  let position = 0
  let tokenIndex = 0

  function append(end: number, span?: LabeledSpan): boolean {
    if (end < position || end > points.length) return false
    if (end === position) return true
    const start = position
    const parts: Passage['parts'] = []
    while (tokenIndex < tokens.length && tokens[tokenIndex].start < end) {
      const token = tokens[tokenIndex]
      if (token.start < position || token.end > end) return false
      parts.push({
        gap: points.slice(position, token.start).join(''),
        text: points.slice(token.start, token.end).join(''),
        token,
      })
      position = token.end
      tokenIndex += 1
    }
    passages.push({ start, span, parts, tail: points.slice(position, end).join('') })
    position = end
    return true
  }

  for (const span of spans) {
    if (!append(span.start) || !append(span.end, span)) return splitPassages(text, tokens, [])
  }
  if (!append(points.length)) return [{ start: 0, parts: [], tail: text }]
  return passages
}

export function AnnotationLegend({ styles }: { styles: readonly AnnotationStyle[] }) {
  return (
    <ul aria-label="Annotation legend" className="flex flex-wrap gap-x-4 gap-y-2 text-xs">
      {styles.map(({ tone, label }) => (
        <li key={tone}><span className={'rounded px-1 py-0.5 ' + tones[tone]}>{label}</span></li>
      ))}
    </ul>
  )
}

const noSpans: readonly LabeledSpan[] = []

export function ArticleAnnotations({ text, tokens, styleToken, grouped }: {
  text: string
  tokens: readonly Token[]
  styleToken?: (token: Token) => AnnotationStyle
  grouped?: GroupedSpans
}) {
  const { selectedId, selectToken } = useAnalysis()
  const spans = grouped?.spans ?? noSpans
  const passages = useMemo(() => splitPassages(text, tokens, spans), [text, tokens, spans])
  return (
    <div role="group" aria-label="Annotated original text" className="wrap-anywhere rounded-lg border border-line bg-white p-4 leading-8 whitespace-pre-wrap">
      {passages.map(({ start, span, parts, tail }) => {
        const groupLabel = span && grouped
          ? span.label + (grouped.kind === 'entity' ? ' mention ' : ' chunk ') + (span.id + 1)
          : undefined
        const content = parts.map(({ gap, text: tokenText, token }) => {
          const { tone, label } = styleToken?.(token) ?? tokenStyles[token.kind]
          return (
            <Fragment key={token.id}>{gap}<button
              type="button"
              aria-label={tokenText + ', token ' + token.id + ', ' + (groupLabel ?? label)}
              aria-pressed={selectedId === token.id}
              onClick={(event) => selectToken(token.id, event.currentTarget)}
              className={'inline cursor-pointer rounded-sm underline-offset-3 aria-pressed:outline-2 aria-pressed:outline-navy ' + (groupLabel ? 'underline decoration-dotted' : tones[tone])}
            >{tokenText}</button></Fragment>
          )
        })
        if (!span || !grouped) return <Fragment key={start}>{content}{tail}</Fragment>
        const entity = grouped.kind === 'entity'
        return (
          <span
            key={start}
            role="group"
            aria-label={groupLabel}
            title={groupLabel}
            className={entity ? 'rounded-sm bg-violet-100 text-violet-950' : 'rounded-sm bg-cyan-100 text-cyan-950'}
          >
            {!entity && <span aria-hidden="true" className="font-mono font-semibold">[</span>}{content}{tail}{!entity && (
              <span aria-hidden="true" className="font-mono font-semibold">]<sup>{span.label}</sup></span>
            )}
          </span>
        )
      })}
    </div>
  )
}
