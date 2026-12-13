import { ArticleAnnotations } from '../components/ArticleAnnotations'
import { ModulePage } from '../components/ModulePage'
import { ResultTable } from '../components/ResultList'
import { TokenButton } from '../components/TokenButton'
import { FeatureList, TeachingSegments } from '../components/TokenFields'
import { WordInspector } from '../components/WordInspector'

export function Morphology() {
  return (
    <ModulePage
      title="Morphological Analysis"
      introduction={<>
        <p>Morphology studies word forms. spaCy predicts a context-sensitive lemma and grammatical features. The Porter algorithm stems alphabetic tokens for uses such as search, and its output can be shorter than a dictionary word.</p>
        <p className="text-sm">The teaching lexicon illustrates derivation, which forms a new word, and inflection, which marks features such as tense or number. Segment examples are available for a small set of word forms with matching POS tags.</p>
      </>}
      renderResults={(result) => {
        const words = result.tokens.filter((token) => token.kind === 'word')
        return (
          <>
            <section aria-labelledby="morphology-original" className="space-y-3">
              <h2 id="morphology-original" className="text-xl font-semibold">Original article</h2>
              <ArticleAnnotations text={result.text} tokens={result.tokens} />
              <WordInspector />
            </section>
            <section aria-labelledby="word-forms" className="space-y-3">
              <h2 id="word-forms" className="text-xl font-semibold">Word forms</h2>
              <p className="text-sm text-muted">Select a token to see its full annotations and any morpheme explanations.</p>
              {words.length ? (
                <ResultTable items={words} label="Word forms" columns={[
                  { label: 'Word token', cell: (token) => <TokenButton token={token} /> },
                  { label: 'Lemma', cell: (token) => token.lemma ?? 'Unavailable' },
                  { label: 'Porter stem', cell: (token) => token.stem ?? 'Unavailable' },
                  { label: 'Grammatical features', cell: (token) => <FeatureList features={token.morphology} /> },
                  { label: 'Teaching morphemes', cell: (token) => <TeachingSegments decomposition={token.decomposition} /> },
                ]} />
              ) : <p className="text-sm text-muted">This article has no word tokens.</p>}
            </section>
          </>
        )
      }}
    />
  )
}
