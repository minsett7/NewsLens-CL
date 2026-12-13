import { useState } from 'react'
import {
  AnalysisFeedback, MetricGrid, NoAnalysis, tokenKindLabel,
} from '../components/AnalysisUI'
import { AnnotationLegend, ArticleAnnotations, tokenStyles } from '../components/ArticleAnnotations'
import { ResultList } from '../components/ResultList'
import { WordInspector } from '../components/WordInspector'
import { useAnalysis } from '../state/analysisState'

const viewButton = 'min-h-11 cursor-pointer rounded-md px-4 py-2 text-sm font-semibold text-muted aria-pressed:bg-mint aria-pressed:text-navy'

export function Tokenization() {
  const { result, selectedId, selectToken } = useAnalysis()
  const [view, setView] = useState<'tokens' | 'sentences'>('tokens')

  return (
    <div className="space-y-6">
      <header>
        <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">Tokenization</h1>
        <p className="mt-3 max-w-2xl leading-relaxed text-muted">
          Tokenization breaks text into units that later NLP steps can annotate. spaCy can split contractions
          and punctuation into separate tokens even when there are no spaces between them.
        </p>
        <p className="mt-2 max-w-2xl text-sm leading-relaxed text-muted">
          NewsLens counts a word token when it contains a Unicode letter or number. The displayed
          offsets count Unicode code points and end just after the token.
        </p>
      </header>
      <AnalysisFeedback />
      {!result ? <NoAnalysis /> : (
        <>
          <MetricGrid values={[
            { label: 'Tokens', value: result.stats.total_tokens },
            { label: 'Word tokens', value: result.stats.word_tokens },
            { label: 'Punctuation', value: result.stats.punctuation_tokens },
            { label: 'Symbols or other', value: result.stats.other_tokens },
            { label: 'Sentences', value: result.stats.sentence_count },
          ]} />
          <section aria-labelledby="tokenized-article-heading" className="space-y-3">
            <h2 id="tokenized-article-heading" className="text-xl font-semibold">Original article</h2>
            <AnnotationLegend styles={Object.values(tokenStyles)} />
            <ArticleAnnotations text={result.text} tokens={result.tokens} styleToken={(token) => tokenStyles[token.kind]} />
            <WordInspector />
          </section>
          <section aria-labelledby="tokenization-details" className="space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 id="tokenization-details" className="text-xl font-semibold">Boundaries</h2>
              <div role="group" aria-label="Boundary view" className="flex rounded-lg border border-line bg-white p-1">
                <button type="button" aria-pressed={view === 'tokens'} className={viewButton} onClick={() => setView('tokens')}>Tokens</button>
                <button type="button" aria-pressed={view === 'sentences'} className={viewButton} onClick={() => setView('sentences')}>Sentences</button>
              </div>
            </div>
            {view === 'tokens' ? (
              <ResultList items={result.tokens} label="Tokens" renderItem={(token) => (
                <button
                  type="button"
                  aria-pressed={selectedId === token.id}
                  aria-label={token.text + ', token ' + token.id}
                  onClick={(event) => selectToken(token.id, event.currentTarget)}
                  className="block h-full w-full cursor-pointer rounded-xl border border-line bg-white p-4 text-left hover:border-teal-deep aria-pressed:border-teal-deep aria-pressed:bg-mint/45"
                >
                  <span className="block wrap-anywhere font-semibold">{token.text}</span>
                  <span className="mt-1 block text-xs leading-relaxed text-muted">
                    Token {token.id} · {tokenKindLabel[token.kind]} · [{token.start}, {token.end})
                  </span>
                </button>
              )} />
            ) : (
              <ResultList items={result.sentences} label="Sentences" renderItem={(sentence) => (
                <article className="h-full rounded-xl border border-line bg-white p-4">
                  <h3 className="text-sm font-semibold">Sentence {sentence.id + 1}</h3>
                  <p className="mt-1 wrap-anywhere whitespace-pre-wrap">{sentence.text}</p>
                  <p className="mt-2 text-xs text-muted">
                    {sentence.token_ids.length} tokens · [{sentence.start}, {sentence.end})
                  </p>
                </article>
              )} />
            )}
          </section>
        </>
      )}
    </div>
  )
}
