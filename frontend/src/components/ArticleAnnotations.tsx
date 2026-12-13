import { Fragment, useMemo } from 'react'
import type { TextRange, Token, TokenKind } from '../api/types'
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

function splitRanges<T extends TextRange>(text: string, spans: readonly T[]) {
  const points = Array.from(text)
  const parts: { gap: string; text: string; span: T }[] = []
  let position = 0
  for (const span of spans) {
    if (span.start < position || span.end > points.length) return { parts: [], tail: text }
    parts.push({
      gap: points.slice(position, span.start).join(''),
      text: points.slice(span.start, span.end).join(''),
      span,
    })
    position = span.end
  }
  return { parts, tail: points.slice(position).join('') }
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

export function ArticleAnnotations({ text, tokens, styleToken }: {
  text: string
  tokens: readonly Token[]
  styleToken: (token: Token) => AnnotationStyle
}) {
  const { selectedId, selectToken } = useAnalysis()
  const { parts, tail } = useMemo(() => splitRanges(text, tokens), [text, tokens])
  return (
    <div role="group" aria-label="Annotated original text" className="wrap-anywhere rounded-lg border border-line bg-white p-4 leading-8 whitespace-pre-wrap">
      {parts.map(({ gap, text: tokenText, span: token }) => {
        const { tone, label } = styleToken(token)
        const selected = selectedId === token.id
        return (
          <Fragment key={token.id}>{gap}<button
            type="button"
            aria-label={tokenText + ', token ' + token.id + ', ' + label}
            aria-pressed={selected}
            onClick={() => selectToken(token.id)}
            className={'inline cursor-pointer rounded-sm underline-offset-3 aria-pressed:outline-2 aria-pressed:outline-navy ' + tones[tone]}
          >{tokenText}</button></Fragment>
        )
      })}{tail}
    </div>
  )
}
