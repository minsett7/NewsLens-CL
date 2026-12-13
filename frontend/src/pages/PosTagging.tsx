import { useState } from 'react'
import type { AnalysisResponse } from '../api/types'
import { ArticleAnnotations, tokenStyles } from '../components/ArticleAnnotations'
import { CategorySummary } from '../components/CategorySummary'
import { ModulePage } from '../components/ModulePage'
import { ResultTable } from '../components/ResultList'
import { TokenButton } from '../components/TokenButton'
import { TagValue } from '../components/TokenFields'
import { WordInspector } from '../components/WordInspector'
import { coarseTags, fineTags } from '../labels'

function PosResults({ result }: { result: AnalysisResponse }) {
  const [requested, setRequested] = useState<string | null>(null)
  const selection = requested !== null && Object.hasOwn(result.pos_distribution, requested) ? requested : null
  const tokens = selection === null ? result.tokens : result.tokens.filter(({ pos }) => pos === selection)
  return (
    <>
      <CategorySummary title="Coarse tag distribution" filterLabel="Filter by coarse tag" counts={result.pos_distribution}
        definitions={coarseTags} selection={selection} onChange={setRequested} />
      <section aria-labelledby="pos-original" className="space-y-3">
        <h2 id="pos-original" className="text-xl font-semibold">Original article</h2>
        <ArticleAnnotations
          text={result.text}
          tokens={result.tokens}
          styleToken={(token) => ({
            tone: selection !== null && token.pos !== selection ? 'kept' : tokenStyles[token.kind].tone,
            label: token.pos || 'Unknown POS',
          })}
        />
        <WordInspector />
      </section>
      <section aria-labelledby="pos-results" className="space-y-3">
        <h2 id="pos-results" className="text-xl font-semibold">Tagged tokens</h2>
        <p className="text-sm text-muted">{tokens.length} of {result.stats.total_tokens} tokens</p>
        <ResultTable items={tokens} label="Tagged tokens" columns={[
          { label: 'Token', cell: (token) => <TokenButton token={token} /> },
          { label: 'Coarse tag', cell: (token) => <TagValue code={token.pos} labels={coarseTags} /> },
          { label: 'Fine tag', cell: (token) => <TagValue code={token.tag} labels={fineTags} /> },
        ]} />
      </section>
    </>
  )
}

export function PosTagging() {
  return (
    <ModulePage
      title="POS Tagging"
      introduction={<>
        <p>Part-of-speech tagging predicts each token’s grammatical category in context. spaCy supplies broad categories such as VERB and more specific English tags such as VBD for past tense.</p>
        <p className="text-sm">Tags help distinguish uses of a word and supply the inputs to chunking. Try “They record the record.” The same spelling can have different roles, and the model can make mistakes.</p>
      </>}
      renderResults={(result) => <PosResults result={result} />}
    />
  )
}
