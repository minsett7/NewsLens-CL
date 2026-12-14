# API specification (implementation target)

Base URL: `http://127.0.0.1:8000/api`. JSON UTF-8. Version 1. Use Pydantic models and matching TypeScript types. The endpoints run on the local backend. Swagger: `/docs` on backend.

## GET /api/health

200: `{ "status": "ready", "model": "en_core_web_sm", "model_version": "<installed version>" }`. If model cannot load, return 503 with error code `MODEL_UNAVAILABLE` and actionable installation guidance. Server should still expose health and docs if possible. Load once through lifespan; no runtime downloads.

## GET /api/samples

200: `{ "samples": [{ "id": "technology", "title": "Research center opening", "category": "Technology", "text": "Microsoft researchers opened a new research center in Singapore on Monday.", "fictional": true }] }`. Return all five samples from local data. No analysis stored in the sample file. IDs unique.

## POST /api/analyze

Request:

```json
{
  "text": "Microsoft researchers opened a new research center in Singapore on Monday.",
  "options": {
    "exclude_nonwords": true,
    "add_stopwords": [],
    "keep_stopwords": []
  }
}
```

`text`: required string, 1–10,000 Unicode code points, not whitespace-only; preserve exactly (do not trim valid input). `options` optional, defaults shown. Each custom list up to 50 entries; trim, casefold, deduplicate, reject empty/multiword/over-50-code-point entries. Keep wins over add and defaults. Options may be implemented in a later phase but default behavior required from engine phase. Do not log text. Process synchronous CPU work outside the async event loop (sync route is fine). Return 200.

### Response schema

Top-level required fields:

| Field | Type | Description |
|---|---|---|
| text | string | Original unmodified text |
| options | object | Effective normalized options |
| metadata | object | model, model_version, spacy_version, nltk_version (strings), pipeline (string array), offset_unit = unicode_code_point |
| stats | object | Counts described below |
| tokens | Token[] | Ordered non-space token annotations |
| sentences | Sentence[] | Ordered sentence spans |
| stopwords | StopwordResult | Filtered view |
| chunks | Chunk[] | Flat non-overlapping spans |
| entities | Entity[] | Non-overlapping model entity spans |
| pos_distribution | Record<string, integer> | Count by POS |
| entity_distribution | Record<string, integer> | Count by entity label |
| chunk_distribution | Record<string, integer> | Count by chunk label |
| chunk_grammar | string | Exact grammar used |
| warnings | string[] | Relevant analysis limitations, not invented results |

`Token`: id (zero-based contiguous integer), text (string), start/end (integer code-point offsets, end exclusive), sentence_id (integer), kind (`word` / `punctuation` / `other`), is_stop_default (boolean), is_stop_effective (boolean), lemma (string or null), stem (string or null), pos (string), tag (string), morphology (object mapping feature name to string), decomposition (null or `{source: "teaching_lexicon", segments: [{text: string, role: "root"|"prefix"|"suffix", process: "base"|"inflection"|"derivation", explanation: string}]}`), chunk_id (integer or null), chunk_iob (string, `O` or `B-NP`, etc.), entity_id (integer or null).

`Sentence`: id, start, end (integers), text (string), token_ids (integer array). Sentence IDs zero-based and contiguous among spans containing exported tokens. Skip whitespace-only spans. Do not tokenize again.

`Chunk` and `Entity`: id (integer, zero-based within own collection), label (string), text (string), start/end (integer), token_ids (integer array). IDs are stable within a response, not across requests. Chunk span boundaries align with exported tokens; entity spans come from spaCy. NER uses all model labels. Chunk spans and entity spans can overlap each other, not others of their own kind.

`StopwordResult`: retained_token_ids (integer array), removed_stopword_token_ids (integer array), excluded_nonword_token_ids (integer array), filtered_text (string), removed_percentage (number). If exclude_nonwords is false, include nonword tokens in retained list. `filtered_text` joins retained tokens with one space.

`stats`: total_tokens, word_tokens, punctuation_tokens, other_tokens, sentence_count, stopword_count, retained_token_count, excluded_nonword_count, chunk_count, entity_count, unique_entity_count (integers). Unique entities count distinct `(label, text.casefold())`. Count occurrences separately.

Example token shape (illustrative, from the above sentence, not a verified model prediction):

```json
{
  "id": 1, "text": "researchers", "start": 10, "end": 21,
  "sentence_id": 0, "kind": "word", "is_stop_default": false,
  "is_stop_effective": false, "lemma": "researcher", "stem": "research",
  "pos": "NOUN", "tag": "NNS", "morphology": {"Number": "Plur"},
  "decomposition": {"source": "teaching_lexicon", "segments": [
    {"text": "research", "role": "root", "process": "base", "explanation": "Base word"},
    {"text": "er", "role": "suffix", "process": "derivation", "explanation": "Forms an agent noun"},
    {"text": "s", "role": "suffix", "process": "inflection", "explanation": "Plural marker"}
  ]},
  "chunk_id": 0, "chunk_iob": "I-NP", "entity_id": null
}
```

### Invariants and error contract

- For each token/sentence/span, `text[start:end]` in Python equals its text. Browser must use `Array.from(text)` with code-point offsets or precompute code-point-to-UTF-16 boundaries; never use JS slice directly with code-point offsets. Use the same convention for length validation. Preserve gaps and line breaks when highlighting.
- Token IDs contiguous, and every token belongs to exactly one exported sentence. Each token has at most one chunk and entity. Chunk IOB and memberships match. `B` begins a span, subsequent members `I`; others `O`.
- total_tokens = word_tokens + punctuation_tokens + other_tokens. total_tokens = retained_token_count + stopword_count + excluded_nonword_count. Lists partition token IDs. All distributions sum to the appropriate totals. Removed percentage uses word_tokens denominator, or zero.
- 422 for invalid JSON/schema/blank/over-limit text/options, 503 model unavailable, 500 unexpected internal failure. Use uniform JSON `{ "error": { "code": "VALIDATION_ERROR", "message": "Text must not be empty." } }` with optional safe `details`; do not include raw article or stack trace in errors. Codes: VALIDATION_ERROR, MODEL_UNAVAILABLE, INTERNAL_ERROR. A frontend network/timeout error may be local and need not follow server shape.
- Input text is never executed as HTML or instructions. The analyzer does no URL fetching. `POST /api/analyze` does not save results.

## Article Library

| Method and path | Request | Success |
| --- | --- | --- |
| `GET /api/articles` | None | 200 with an array of article summaries, newest first |
| `POST /api/articles` | Analysis request with `title` (1–160 code points after trimming) and `kind` (`news` or `blog`) | 201 with the summary. The same normalized request returns the same article ID. |
| `POST /api/articles/search` | JSON `{"query":"research center in Singapore"}`, 1–300 code points after trimming | 200 with matching summaries enriched with `matched_terms`, `matched_phrases`, and `matched_entities` string arrays, highest score first |
| `GET /api/articles/{article_id}` | UUID | 200 with `id`, `title`, `kind`, `saved_at`, and the full `analysis` response |

Each summary includes `id`, `title`, `kind`, and a text preview. Search scores two points per distinct matched keyword, two extra points per matched title word, three points per exact normalized multi-token noun or prepositional phrase, and four points per exact normalized entity name. Ties favor newer uploads. Keywords use non-stopword lemmas from the stored annotations. Titles also match surface forms. Article uploads preserve the complete analysis in a local JSON file.

Invalid input returns 422. Upload and search require the installed model and return 503 if it is unavailable. Listing or opening stored articles can continue without the model. A missing article returns 404 with `ARTICLE_NOT_FOUND`.

## Manual API check after implementation (PowerShell)

```powershell
Invoke-RestMethod http://127.0.0.1:8000/api/health
Invoke-RestMethod http://127.0.0.1:8000/api/samples
$body = @{text='Microsoft researchers opened a new research center in Singapore on Monday.'} | ConvertTo-Json
$result = Invoke-RestMethod -Uri http://127.0.0.1:8000/api/analyze -Method Post -ContentType 'application/json' -Body $body
$result.stats
$result.tokens | Format-Table id,text,pos,tag,lemma,chunk_iob
$result.entities
```
