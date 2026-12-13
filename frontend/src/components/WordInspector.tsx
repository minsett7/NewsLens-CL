import { useEffect, useRef, type ReactNode } from 'react'
import { chunkLabels, coarseTags, entityLabels, fineTags, labelFor } from '../labels'
import { useAnalysis } from '../state/analysisState'
import { secondaryButton, tokenKindLabel } from './AnalysisUI'
import { FeatureList, TagValue, TeachingSegments } from './TokenFields'

function Field({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="mt-2">
      <dt className="font-medium text-muted">{label}</dt>
      <dd className="wrap-anywhere">{children}</dd>
    </div>
  )
}

function Panel({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div className="min-w-0 rounded-lg border border-line bg-white p-4">
      <h3 className="font-semibold">{title}</h3>
      <dl>{children}</dl>
    </div>
  )
}

export function WordInspector() {
  const { result, selection, selectToken } = useAnalysis()
  const heading = useRef<HTMLHeadingElement>(null)
  const token = result?.tokens.find(({ id }) => id === selection?.id)

  useEffect(() => {
    if (selection?.trigger?.isConnected) heading.current?.focus()
  }, [selection])

  if (!result || !token) return null

  const chunk = token.chunk_id === null ? undefined : result.chunks.find(({ id }) => id === token.chunk_id)
  const entity = token.entity_id === null ? undefined : result.entities.find(({ id }) => id === token.entity_id)
  const filterStatus = token.is_stop_effective
    ? 'Removed as a stopword'
    : result.stopwords.excluded_nonword_token_ids.includes(token.id) ? 'Excluded by nonword setting' : 'Retained'

  function close() {
    if (selection?.trigger?.isConnected) selection.trigger.focus()
    else document.getElementById('main')?.focus()
    selectToken(null)
  }

  return (
    <section aria-label="Selected token" className="space-y-4 rounded-xl border border-teal-deep/30 bg-mint/45 p-4 sm:p-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          <h2 ref={heading} tabIndex={-1} className="text-xl font-semibold">Word Inspector</h2>
          <p className="mt-1 wrap-anywhere whitespace-pre-wrap">
            <strong>{token.text}</strong>{' · Token '}{token.id}
          </p>
        </div>
        <button type="button" onClick={close} className={secondaryButton}>Close inspector</button>
      </div>
      <div className="grid gap-3 text-sm sm:grid-cols-2 xl:grid-cols-3">
        <Panel title="Tokenization">
          <Field label="Token type">{tokenKindLabel[token.kind]}</Field>
          <Field label="Sentence">{token.sentence_id + 1}</Field>
          <Field label="Unicode offsets">{'Offset ['}{token.start}{', '}{token.end}{')'}</Field>
        </Panel>
        <Panel title="Stopword Removal">
          <Field label="Default stopword">{token.is_stop_default ? 'Yes' : 'No'}</Field>
          <Field label="Effective stopword">{token.is_stop_effective ? 'Yes' : 'No'}</Field>
          <Field label="Filtered view">{filterStatus}</Field>
        </Panel>
        <Panel title="Morphological Analysis">
          <Field label="Lemma">{token.lemma ?? 'Unavailable'}</Field>
          <Field label="Porter stem">{token.stem ?? 'Unavailable'}</Field>
          <Field label="Grammatical features"><FeatureList features={token.morphology} /></Field>
          <Field label="Teaching morphemes"><TeachingSegments decomposition={token.decomposition} detailed /></Field>
        </Panel>
        <Panel title="POS Tagging">
          <Field label="Coarse tag"><TagValue code={token.pos} labels={coarseTags} /></Field>
          <Field label="Fine tag"><TagValue code={token.tag} labels={fineTags} /></Field>
        </Panel>
        <Panel title="Chunking">
          <Field label="IOB tag"><code>{token.chunk_iob}</code></Field>
          <Field label="Containing chunk">{chunk ? (
            <>{labelFor(chunkLabels, chunk.label) ?? chunk.label} · <span className="whitespace-pre-wrap">{chunk.text}</span></>
          ) : 'No chunk'}</Field>
        </Panel>
        <Panel title="Named Entity Recognition">
          <Field label="Containing entity">{entity ? (
            <><TagValue code={entity.label} labels={entityLabels} /> · <span className="whitespace-pre-wrap">{entity.text}</span></>
          ) : 'No entity'}</Field>
        </Panel>
      </div>
    </section>
  )
}
