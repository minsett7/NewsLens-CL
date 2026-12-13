# NewsLens classroom demo guide

## 14-minute run of show

Use one shared Technology article through all six modules. The presenter assignments follow the project README. Use the backup sentences in rehearsal or during questions.

| Elapsed time | Presenter | Slide or live screen |
| --- | --- | --- |
| 0:00–1:00 | MSP | Intro and dashboard |
| 1:00–2:00 | MSP | Tokenization |
| 2:00–4:00 | MSP | Stopword Removal |
| 4:00–6:00 | NPM | Morphological Analysis |
| 6:00–8:00 | AMZ | POS Tagging |
| 8:00–10:00 | SMW | Chunking |
| 10:00–12:00 | TSND | Named Entity Recognition |
| 12:00–14:00 | All | Word Inspector, NLP Pipeline, and closing |

## Before presenting

1. Install dependencies and the pinned model ahead of time using [the setup instructions](../README.md). On Windows, run `.\start-newslens.bat` after setup and wait for both servers.
2. Open [NewsLens](http://127.0.0.1:5173) and check that the dashboard shows the English model is ready. Turn on **Presentation mode** and use **Menu** to switch pages.
3. Rehearse the main sample on the presentation laptop with the projector connected and the internet disconnected. Keep a screenshot from a successful run as a labeled backup.
4. To reset for a new run, open the dashboard and select **Clear**. This resets the draft, result, filters, and token selection. Choose a sample or paste a sentence, then select **Analyze**.

## 1. Introduction and dashboard · MSP · 1 minute

**On screen.** Choose **Technology · Research center opening** under **Fictional sample**, then select **Analyze**.

> Microsoft researchers opened a new research center in Singapore on Monday.

**Say.** “NewsLens is a classroom tool for exploring the linguistic structure of English news-style text. This sentence is fictional. We analyze it once and use the shared result to answer six questions, from where a token begins to which spans the model identifies as named entities.”

**Point out.** The summary shows **12 tokens, 11 word tokens, 1 sentence, 3 stopwords, 5 chunks, and 3 entity spans**. The numbers below were observed with spaCy 3.8.21, `en_core_web_sm` 3.8.0, and NLTK 3.9.2.

## 2. Tokenization · MSP · 1 minute

**On screen.** Open **Tokenization** and find **Boundaries**. Show **Tokens**, then switch to **Sentences**. Select `researchers` in the article or token list.

**Say.** “Tokenization divides text into units a program can annotate. A letter or number qualifies a token as a word token in this app. The period has its own token even though it touches ‘Monday.’ We also keep each token’s location so the app can highlight the exact occurrence.”

| On-screen evidence | Meaning |
| --- | --- |
| 12 total tokens, 11 word tokens, 1 punctuation token | Whitespace stays visible in the original text. The exported token list counts non-space units. |
| `researchers`, token ID **1**, offset `[10, 21)` | IDs begin at zero. The start is included and the end is excluded. Offsets count Unicode code points. |
| `.`, token ID **11**, offset `[73, 74)` | Punctuation has a separate token and a position in the same text. |

**Handoff.** “Now that we have tokens, we can choose which ones to keep in a filtered view.”

## 3. Stopword Removal · MSP · 2 minutes

**On screen.** Open **Stopword Removal**. Compare **Original article**, **Filtered text**, and **Removed and excluded tokens**. Show that the removal list distinguishes stopwords from punctuation.

| Setting | Observed result |
| --- | --- |
| Defaults | Removes `a`, `in`, and `on`. Three of 11 word tokens is **27.27%**. The period is excluded separately, leaving eight retained tokens. |
| **Keep words** → `on` → **Apply filters** | Two of 11 word tokens are removed, or **18.18%**. The filtered view ends with `Singapore on Monday`. |
| Optional **Add stopwords** → `center` with an empty Keep field | Four of 11 word tokens are removed, or **36.36%**. **Keep words** takes priority if the same entry appears in both lists. |
| Optional **Exclude punctuation and symbols** unchecked, other settings at defaults | The period appears as `Monday .` in the filtered view. The stopword percentage stays **27.27%**. |

Default filtered text is `Microsoft researchers opened new research center Singapore Monday`.

**Say.** “A stopword list can help when you want to focus on content words for keyword search. The app joins retained tokens with spaces. Filtering can change meaning, especially when it drops negation. The other modules get the original article with its full context.”

Before handing over, clear both override fields, check **Exclude punctuation and symbols**, and select **Apply filters** to restore the default view.

**Handoff.** “We’ve seen which tokens are kept in a filtered view. Now we’ll look at the forms and grammatical features of individual words.”

## 4. Morphological Analysis · NPM · 2 minutes

**On screen.** Open **Morphological Analysis**. In **Word forms**, select `researchers`, then `opened`.

| Word | spaCy lemma | Porter stem | Grammatical features | Teaching morphemes |
| --- | --- | --- | --- | --- |
| `researchers` | `researcher` | `research` | `Number=Plur` | `research + er + s` |
| `opened` | `open` | `open` | `Tense=Past`, `VerbForm=Fin` | `open + ed` |
| `Singapore` | `Singapore` | `singapor` | `Number=Sing` | Unavailable |

**Say.** “A lemma is a dictionary-style form. A Porter stem groups written forms for uses such as search, so it can produce something like ‘singapor.’ Grammatical features describe how the word is used here. In our teaching example, `-er` derives the noun ‘researcher’ and `-s` inflects it for plural. The `-ed` in ‘opened’ marks past tense in this sentence. These segments come from a small teaching lexicon.”

**If asked about irregular forms.** In the backup example, `went` has lemma `go` and stem `went`. `children` has lemma `child` and stem `children`. Both have unavailable teaching decompositions.

**Handoff.** “Word form tells us about features like tense and number. The POS view shows the grammatical category the model assigns to each token.”

## 5. POS Tagging · AMZ · 2 minutes

**On screen.** Open **POS Tagging**. Point to **Coarse tag distribution** and **Tagged tokens**, then use **Filter by coarse tag** to select `NOUN`.

| Token | Coarse tag | Fine tag |
| --- | --- | --- |
| `Microsoft` | `PROPN` · proper noun | `NNP` · singular proper noun |
| `researchers` | `NOUN` · noun | `NNS` · plural noun |
| `research` | `NOUN` · noun | `NN` · singular or mass noun |
| `opened` | `VERB` · verb | `VBD` · past-tense verb |
| `new` | `ADJ` · adjective | `JJ` · adjective |
| `in` | `ADP` · adposition | `IN` · preposition or subordinating conjunction |

**Say.** “Coarse tags give broad grammatical categories. Fine English tags give more detail, such as singular versus plural or past tense. In ‘new research center,’ ‘research’ has the tag `NOUN` even though the same spelling can be a verb in another sentence. The model uses surrounding words to choose a tag.”

**If time allows.** Use `They record the record.` The first `record` is `VERB / VBP`, and the second is `NOUN / NN`. The two positions have separate token IDs. Reload the Technology sample before handing over.

**Handoff.** “The chunker takes those fine tags and looks for patterns across neighboring tokens.”

## 6. Chunking · SMW · 2 minutes

**On screen.** Open **Chunking**. Point to **Bracketed phrases**, **Chunk grammar**, and **IOB tags**.

```text
[Microsoft researchers] NP   [opened] VP   [a new research center] NP
[in Singapore] PP             [on Monday] PP   . O
```

| Example | What to explain |
| --- | --- |
| `a new research center` | A noun phrase (`NP`) with the fine-tag pattern `DT JJ NN NN`. |
| `opened` | A one-token verb phrase (`VP`) with fine tag `VBD`. |
| `in Singapore` | A prepositional phrase (`PP`) with `IN NNP`. The PP rule runs first and claims both tokens as one chunk. |
| `Microsoft` → `B-NP`, `researchers` → `I-NP`, `.` → `O` | `B` begins a chunk, `I` continues it, and `O` is outside a chunk. |

**Say.** “NLTK applies the displayed rules to the fine POS tags one sentence at a time. The grammar looks for prepositional phrases first, then noun phrases, then verb phrases. We get five flat, non-overlapping chunks and one outside token, the period. This is useful for finding short phrases. More complex structures can be missed or grouped differently.”

**If asked to read a rule.** In the NP rule, the determiner or possessive pronoun is optional, adjective tags can repeat or be absent, and at least one noun tag is required. The PP rule uses that same pattern after an `IN` or `TO` tag. This shortcut can mislabel an infinitival `to`.

**Handoff.** “Chunking gives us phrases based on grammar. Named entity recognition looks for spans such as organizations, places, and dates.”

## 7. Named Entity Recognition · TSND · 2 minutes

**On screen.** Open **Named Entity Recognition**. Point to the highlights in **Original article**, then select `ORG` in **Filter by entity label**. Show the **Entity mentions** table and return the filter to **All categories** before the Word Inspector handoff.

| Highlight | Observed model label | Meaning |
| --- | --- | --- |
| `Microsoft` | `ORG` | Organization |
| `Singapore` | `GPE` | Geopolitical entity, such as a country or city |
| `Monday` | `DATE` | Date expression |

**Say.** “NER predicts a text span and a category. Here we have three mentions and three unique entities because no label-and-text pair repeats. Entity boundaries are independent of chunk boundaries. ‘Singapore’ is an entity inside the larger chunk ‘in Singapore.’ The model identifies the mention ‘Monday’ as a date expression. Establishing what happened or when it happened would require additional analysis and evidence.”

**If asked about repeated or multiword mentions.** The Apple backup sentence gives five occurrences and four unique entities, with two separate `Apple` highlights. In the Business sample, `$5 million` is one `MONEY` span.

**Handoff.** “Let’s select one token and see how all six views connect.”

## 8. Word Inspector, Pipeline, and closing · All · 2 minutes

1. Select `Singapore` in the article. In **Word Inspector**, point to token **8**, offset `[54, 63)`, its retained stopword status, lemma `Singapore`, stem `singapor`, `PROPN / NNP`, chunk `in Singapore` with `I-PP`, and entity `Singapore / GPE`.
2. Open **NLP Pipeline**. Point to the original article feeding one spaCy document, the independent stopword branch, and the dependency from fine POS tags to chunking. If asked how this differs from the installed model, scroll to **Installed spaCy component order**. The display reads `tok2vec → tagger → parser → attribute_ruler → lemmatizer → ner`. The tokenizer creates the document before these components run.
3. Close with “One article gives us six aligned views of English text. spaCy provides the annotations from the original context, and NLTK provides Porter stems and rule-based chunks. Each result answers a specific linguistic question.”
4. If time remains, accept a new English sentence and analyze it on the dashboard. A prepared fictional fallback is `NASA announced a new mission in Florida on Friday.` It produced `NASA / ORG`, `Florida / GPE`, and `Friday / DATE`.

## Backup sentences and observed outputs

Start a backup example from the dashboard with **Clear**, then paste the text and select **Analyze**. To resume the shared demo, select **Clear**, choose the Technology sample, and select **Analyze**.

| Module | Fictional test input | What to show |
| --- | --- | --- |
| Tokenization | `The team's report isn't ready. It arrives tomorrow.` | Two sentences. `team's` becomes `team` + `'s` and `isn't` becomes `is` + `n't`. |
| Stopwords | `The company did not approve the plan.` | Default view reads `company approve plan`. Add `not` to **Keep words** to get `company not approve plan`. |
| Morphology | `The researchers reopened the center. The children went home.` | `reopened → reopen`, `children → child`, `went → go` as lemmas. Show the supported segmentation `re + open + ed` on `reopened`. |
| POS | `They record the record.` | `record` first as `VERB / VBP`, then as `NOUN / NN`. |
| Chunking | `The young students visited the new library in Yangon.` | `[The young students] NP [visited] VP [the new library] NP [in Yangon] PP`. |
| NER | `Apple opened an office in London. Apple hired 50 employees on Monday.` | Five mentions, four unique entities. `Apple / ORG` appears twice, plus `London / GPE`, `50 / CARDINAL`, and `Monday / DATE`. |

## Built-in samples and observed outputs

All five samples are fictional. These counts and spans came from the installed model and the default filters.

| Sample | Tokens | Word tokens | Sentences | Stopwords | Chunks | Mentions | Observed entity spans |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | --- |
| Technology · Research center opening | 12 | 11 | 1 | 3 | 5 | 3 | `Microsoft / ORG`, `Singapore / GPE`, `Monday / DATE` |
| Education · University project presentations | 21 | 19 | 2 | 8 | 10 | 3 | `the University of Information Technology / ORG`, `Yangon / GPE`, `Friday / DATE` |
| Business · Renewable energy investment | 19 | 17 | 1 | 5 | 8 | 4 | `GreenBridge / ORG`, `$5 million / MONEY`, `Thailand / GPE`, `Tuesday / DATE` |
| Sports · Tokyo tennis tournament | 20 | 18 | 2 | 7 | 8 | 3 | `Maya Chen / PERSON`, `Tokyo / GPE`, `Sunday / DATE` |
| Health · Exercise and sleep study | 22 | 20 | 2 | 7 | 11 | 2 | `London / GPE`, `June / DATE` |

### Observed boundary differences

- **Education.** The `ORG` span `the University of Information Technology` crosses two chunks, `at the University / PP` and `of Information Technology / PP`. Chunking groups by fine tags, and spaCy predicts entity spans separately.
- **Business.** `$` is a separate symbol token, while the `MONEY` entity spans the full `$5 million`. The default filtered view drops the currency symbol and the period separately from the five stopwords.
- **Unicode backup.** Try `🙂 Apple opened an office in London. Apple opened another.` The first `Apple` is token 1 at `[2, 7)`, and the second is token 8 at `[36, 41)`. The model included the emoji in the first `ORG` span, `🙂 Apple`, while the tokenization view shows it as a separate symbol. Use the unadorned Apple backup above to demonstrate repeated `Apple / ORG` mentions.

## Likely lecturer questions

- **Why keep the original article for analysis?** Context words contribute to grammatical tagging and entity recognition. The stopword view supports tasks such as keyword search and leaves the original article available for those analyses.
- **How does the backend work?** React sends one `POST /api/analyze` request to the local FastAPI backend. FastAPI validates the text, the loaded English spaCy pipeline creates one document per request, and the backend returns all annotations and counts together. The frontend reuses that result as you navigate.
- **Is this generative AI?** The app uses a locally installed spaCy model for linguistic annotations and deterministic NLTK algorithms for stemming and chunking.
- **What happens with the same entity twice?** Both spans appear in the article because they have different offsets. The unique count groups mentions by label and case-insensitive text.
- **How accurate is it?** Accuracy depends on the text, model and chunk rules. A project-specific accuracy score would require a labeled evaluation set. If an annotation looks wrong during the demo, show it and explain which method produced it.
- **Can it verify news?** It identifies linguistic structure and mentions. Verifying a claim requires external evidence.
- **Can it run without internet?** The browser and API communicate locally after the dependencies and model are installed. Check the app on the presentation machine before class.
