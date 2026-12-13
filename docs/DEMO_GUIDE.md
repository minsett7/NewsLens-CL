# NewsLens classroom demo guide

## Demo articles (fictional, for education)

1. Technology — Microsoft researchers opened a new research center in Singapore on Monday.
2. Education — Students at the University of Information Technology presented their projects in Yangon on Friday. Their teachers reviewed the results.
3. Business — A fictional company called GreenBridge announced a $5 million investment in renewable energy in Thailand on Tuesday.
4. Sports — Maya Chen won a fictional tennis tournament in Tokyo on Sunday. She thanked her coaches after the match.
5. Health — Researchers at a fictional institute in London studied how regular exercise affects sleep. The team published its findings in June.

All are invented demo sentences, not actual reporting. Do not attach news URLs or imply that the events happened. The first is the main shared demo. Predictions below are illustrative and must be checked against the installed model before class.

## Recommended 12–15 minute sequence (adjust to professor's allocated time)

| Time | Presenter | Live actions and talking points |
|---|---|---|
| 1 min | MSP | Introduce the problem: extracting linguistic structure from news text. Load technology sample and analyze. |
| 2–3 min | MSP | Show tokens, punctuation and sentences, then switch to stopwords. Compare original with filtered view. Explain why removal is optional. |
| 2–3 min | NPM | Select researchers and opened. Compare lemma, stem and morphological features; show supported decomposition and explain its limits. |
| 2 min | AMZ | Show NOUN/VERB/PROPN and fine tags, click words, compare ambiguous uses of record. |
| 2 min | SMW | Show flat phrase brackets, rules and IOB tags, explain why chunking depends on POS. |
| 2 min | TSND | Highlight Microsoft, Singapore, Monday if predicted; explain labels and occurrence counts. |
| 1–2 min | All | Word Inspector + conceptual pipeline, then accept a new sentence from professor. |

## Main sample walkthrough

Illustrative tokenization: Microsoft | researchers | opened | a | new | research | center | in | Singapore | on | Monday | . (12 non-space tokens, 11 word tokens, 1 punctuation, 1 sentence if tokenizer behaves as anticipated).

Illustrative stopwords: a, in, on (3/11 = 27.27%). Filtered display: Microsoft researchers opened new research center Singapore Monday. The period is excluded separately. Actual default stopword flags determine output.

Morphology: researchers = lemma researcher, plural noun; teaching example research + er (derivation) + s (inflection). opened = lemma open, past-tense form in this context. Porter stemming is a separate normalization operation; the exact returned stem must be observed. Not all words have known decompositions.

POS: Microsoft PROPN, researchers NOUN, opened VERB, new ADJ, in ADP, etc. Fine tags such as NNS/VBD show more detail. Model may choose differently.

Flat chunks with proposed rules and typical fine tags: [Microsoft researchers] NP, [opened] VP, [a new research center] NP, [in Singapore] PP, [on Monday] PP, period O. First two tokens B-NP and I-NP. PPs take priority so contained noun words are not separately chunked.

NER: possible Microsoft ORG, Singapore GPE, Monday DATE. Entity models are context-dependent; missing/incorrect predictions are educational examples, not bugs by themselves.

## Additional live examples

- Tokenization: `The team's report isn't ready. It arrives tomorrow.`
- Stopwords and meaning: `The company did not approve the plan.` (negation removal can distort meaning).
- Morphology: `The researchers reopened the center. The children went home.` (irregular forms and bounded decomposition).
- POS ambiguity: `They record the record.` (context matters; model may make mistakes).
- Chunking: `The young students visited the new library in Yangon.`
- NER: `Apple opened an office in London. Apple hired 50 employees on Monday.` (repeated entity mentions; numeric expression may be labeled).
- Offset/robustness test: `🙂 Apple opened an office in London. Apple opened another.`

## Likely professor questions

**Why not remove stopwords first?** Grammatical words provide context for tagging and NER. Filtering is an independent derived view, not an obligatory preprocessing step.

**What is the difference between a stem and a lemma?** A stem is a normalization produced by a stemming algorithm, potentially not a dictionary word. A lemma is a context-sensitive canonical form. Neither alone gives a complete morpheme analysis.

**Does it split every word into morphemes?** No. The app provides model grammatical features and a limited vetted teaching lexicon for segmentation; it does not pretend to perform unrestricted decomposition.

**Why use spaCy and NLTK together?** spaCy provides contextual tokens, tags, features and entities; NLTK supplies transparent stemming and rule-based chunking. Reusing one token sequence maintains alignment.

**How are chunks different from named entities?** Chunks are shallow syntactic groups; entities are mentions of semantic categories. Boundaries may overlap but are not equivalent.

**Is this an LLM?** No. The app runs a small trained spaCy pipeline and deterministic algorithms locally; no generative AI API is called. Codex is used to develop the app, not analyze articles.

**Can it verify news?** No. Linguistic annotations do not establish truth, intent, relationships or event facts.

**How accurate is it?** Accuracy depends on model, domain and rules. No project-specific accuracy metric is claimed without a labeled evaluation set. Demonstrate errors transparently.

## Classroom checklist

Preinstall dependencies/model; verify the app runs without internet. Bring a laptop charger, open both terminals, set browser zoom, verify presentation mode, rehearse with actual model outputs, reset input before each demonstration if necessary. Keep a screenshot of a real successful analysis as backup if live execution fails. Do not present a screenshot as a live result.
