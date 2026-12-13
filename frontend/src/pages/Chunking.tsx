import { MetricGrid } from '../components/AnalysisUI'
import { ArticleAnnotations } from '../components/ArticleAnnotations'
import { ModulePage } from '../components/ModulePage'
import { ResultTable } from '../components/ResultList'
import { TokenButton } from '../components/TokenButton'
import { TagValue } from '../components/TokenFields'
import { WordInspector } from '../components/WordInspector'
import { chunkLabels, fineTags } from '../labels'

export function Chunking() {
  return (
    <ModulePage
      title="Chunking"
      introduction={<>
        <p>Chunking groups neighboring tokens into phrases. NLTK applies the displayed rules to the model’s fine POS tags within each sentence.</p>
        <p className="text-sm">Flat chunks help locate phrases such as noun groups. The shallow rules can miss phrases or group tokens incorrectly, especially in complex sentences.</p>
      </>}
      renderResults={(result) => {
        const unchunked = result.tokens.filter((token) => token.chunk_iob === 'O').length
        const chunksById = new Map(result.chunks.map((chunk) => [chunk.id, chunk]))
        return (
          <>
            <MetricGrid values={[
              { label: 'Chunks', value: result.stats.chunk_count },
              { label: 'Unchunked tokens', value: unchunked },
              ...Object.entries(result.chunk_distribution).map(([label, count]) => ({ label: label + ' chunks', value: count })),
            ]} />
            <section aria-labelledby="bracketed-phrases" className="space-y-3">
              <h2 id="bracketed-phrases" className="text-xl font-semibold">Bracketed phrases</h2>
              <ul aria-label="Chunk legend" className="flex flex-wrap gap-x-4 gap-y-2 text-sm text-muted">
                {Object.entries(chunkLabels).map(([code, name]) => <li key={code}><code>{code}</code> · {name}</li>)}
              </ul>
              {result.chunks.length === 0 && <p className="text-sm text-muted">The grammar matched no chunks in this article.</p>}
              <ArticleAnnotations text={result.text} tokens={result.tokens} grouped={{ kind: 'chunk', spans: result.chunks }} />
              <WordInspector />
            </section>
            <section aria-labelledby="chunk-grammar" className="space-y-3">
              <h2 id="chunk-grammar" className="text-xl font-semibold">Chunk grammar</h2>
              <p className="text-sm leading-relaxed text-muted">Rules run top to bottom. PP goes first so a noun phrase inside a matched prepositional phrase stays in the same chunk. The rule can also match some infinitival uses of TO.</p>
              <pre className="overflow-x-auto rounded-xl border border-line bg-white p-4 text-sm" tabIndex={0}><code>{result.chunk_grammar}</code></pre>
            </section>
            <section aria-labelledby="iob-heading" className="space-y-3">
              <h2 id="iob-heading" className="text-xl font-semibold">IOB tags</h2>
              <p className="text-sm text-muted"><code>B</code> begins a chunk, <code>I</code> continues it, and <code>O</code> marks a token outside a chunk.</p>
              <ResultTable items={result.tokens} label="IOB tags" columns={[
                { label: 'Token', cell: (token) => <TokenButton token={token} /> },
                { label: 'Fine POS tag', cell: (token) => <TagValue code={token.tag} labels={fineTags} /> },
                { label: 'IOB', cell: (token) => <code>{token.chunk_iob}</code> },
                { label: 'Chunk text', cell: (token) => token.chunk_id === null
                  ? 'Outside a chunk'
                  : <span className="whitespace-pre-wrap">{chunksById.get(token.chunk_id)?.text ?? 'Unavailable'}</span> },
              ]} />
            </section>
          </>
        )
      }}
    />
  )
}
