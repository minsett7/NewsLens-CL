import { useState } from 'react'
import type { AnalysisResponse } from '../api/types'
import { MetricGrid } from '../components/AnalysisUI'
import { ArticleAnnotations } from '../components/ArticleAnnotations'
import { CategorySummary } from '../components/CategorySummary'
import { ModulePage } from '../components/ModulePage'
import { ResultTable } from '../components/ResultList'
import { TokenButton } from '../components/TokenButton'
import { TagValue } from '../components/TokenFields'
import { WordInspector } from '../components/WordInspector'
import { entityLabels } from '../labels'

function EntityResults({ result }: { result: AnalysisResponse }) {
  const [requested, setRequested] = useState<string | null>(null)
  const selection = requested !== null && Object.hasOwn(result.entity_distribution, requested) ? requested : null
  const mentions = selection === null ? result.entities : result.entities.filter(({ label }) => label === selection)
  const tokensById = new Map(result.tokens.map((token) => [token.id, token]))

  return (
    <>
      <MetricGrid values={[
        { label: 'Entity occurrences', value: result.stats.entity_count },
        { label: 'Unique entities', value: result.stats.unique_entity_count },
      ]} />
      <CategorySummary title="Entity categories" filterLabel="Filter by entity label" counts={result.entity_distribution}
        definitions={entityLabels} selection={selection} onChange={setRequested} />
      <section aria-labelledby="entity-original" className="space-y-3">
        <h2 id="entity-original" className="text-xl font-semibold">Original article</h2>
        {result.entities.length > 0 && <p className="text-sm text-muted">Select a token to see its containing entity, including the label and full mention.</p>}
        <ArticleAnnotations text={result.text} tokens={result.tokens} grouped={{ kind: 'entity', spans: mentions }} />
        <WordInspector />
      </section>
      <section aria-labelledby="entity-mentions" className="space-y-3">
        <h2 id="entity-mentions" className="text-xl font-semibold">Entity mentions</h2>
        {mentions.length === 0 ? (
          <p className="text-sm text-muted">The model detected no entity mentions in this article.</p>
        ) : (
          <>
            <p className="text-sm text-muted">{mentions.length} of {result.stats.entity_count} mentions. Repeated occurrences have separate offsets. Unique counts group case variants within each category.</p>
            <ResultTable items={mentions} label="Entity mentions" columns={[
              { label: 'Mention', cell: (span) => <span className="whitespace-pre-wrap">{span.text}</span> },
              { label: 'Category', cell: (span) => <TagValue code={span.label} labels={entityLabels} /> },
              { label: 'Offsets', cell: (span) => <span className="tabular-nums">[{span.start}, {span.end})</span> },
              { label: 'Inspect tokens', cell: (span) => (
                <div className="flex flex-wrap gap-x-2 gap-y-1">
                  {span.token_ids.map((id) => {
                    const token = tokensById.get(id)
                    return token ? <TokenButton key={id} token={token} /> : null
                  })}
                </div>
              ) },
            ]} />
          </>
        )}
      </section>
    </>
  )
}

export function Entities() {
  return (
    <ModulePage
      title="Named Entity Recognition"
      introduction={<>
        <p>Named entity recognition predicts spans that mention people, places, organizations, dates, and other categories. The view uses the exact spans returned by spaCy.</p>
        <p className="text-sm">Entity labels help scan an article for mentions. The model can miss or mislabel a span, and its predictions describe mentions and their categories.</p>
      </>}
      renderResults={(result) => <EntityResults result={result} />}
    />
  )
}
