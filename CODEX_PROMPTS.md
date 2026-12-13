# Codex prompts — paste one at a time

Use these in the repository root. Start with the master prompt. Do not send all phases concurrently. Each phase assumes the previous phase is reviewed and working. The files are the detailed specification; these prompts are execution instructions. In a new Codex session, point it back to AGENTS.md and the specs.

## Master / Phase 1 — bootstrap

```text
You are the senior full-stack engineer implementing NewsLens, an educational Intelligent News Analyzer for a five-person computational linguistics university presentation. Work directly in this repository. Read AGENTS.md, docs/PROJECT_SPEC.md, docs/API_SPEC.md and docs/DEMO_GUIDE.md completely before changing code.

Build a real, locally runnable English NLP web application using React + TypeScript + Vite + Tailwind and Python 3.11 + FastAPI + spaCy en_core_web_sm + NLTK. The six modules are Tokenization, Stopword Removal, Morphological Analysis, POS Tagging, Chunking and Named Entity Recognition. Include the shared dashboard, word inspector, pipeline and presentation mode as specified. No LLM, GPU, paid APIs, external runtime calls or database. The app is not a fact-checker.

For this phase ONLY: inspect existing files and installed tools, preserve user changes, create the planned backend/frontend skeleton, configure local Vite /api proxy, Python requirements and frontend lockfile, add model setup/health endpoint and local sample endpoint, minimal responsive navigation shell and tests for bootstrap behavior. Create README.md with platform-specific setup and actual commands. Confirm supported package versions rather than guessing. Add docs/IMPLEMENTATION_STATUS.md with phase checklist and evidence. Do not claim the six modules are working yet; label placeholders explicitly. Run available tests/lint/build, report actual results and blockers, and stop at a reviewable boundary. Do not commit or push. Do not read unrelated secrets or .env files.
```

## Phase 2 — NLP backend core

```text
Implement Phase 2. Read AGENTS.md and the two specs; inspect the existing project and phase status. Build POST /api/analyze and complete Pydantic response types exactly per API_SPEC.md. Use one cached spaCy model and one Doc per article. Preserve original text, code-point offsets, unique contiguous token IDs and sentence membership. Implement actual tokenization, default and custom stopwords, Porter stemming, spaCy lemma/morph/POS, limited POS-guarded educational decomposition, sentence-local flat NLTK RegexpParser chunking and IOB, and spaCy doc.ents. Keep filtering independent; all stats and distributions derive from the real token/span lists. No corpus downloads, hardcoded predictions or fake confidence. Provide uniform error responses and explicit model-missing behavior. Use Python test fixtures and real model integration tests to check schema, alignment, filtering invariance, irregular words, rule order, repeated tokens, Unicode and blank/oversize/punctuation-only inputs. Tests must not silently skip missing-model coverage: report which tests ran and which were blocked. Run tests, verify a real sample response, update status and README; no commit/push.
```

## Phase 3 — frontend analysis shell and MSP modules

```text
Implement Phase 3 based on the current actual API. Read AGENTS.md and specs. Build the typed API client and shared analysis state, dashboard, sample selector, textarea with code-point count, Analyze/Clear, loading/error states, stale result indicator, request timeout and race protection. Build Tokenization and Stopword Removal pages (presenter MSP), with sentence/token cards, token metadata and counts, highlighted original text, before/after normalized filtered text, custom add/keep controls and separate nonword toggle. The analyzer must use only actual backend results. Write a reusable annotation renderer using code-point offsets (convert safely for JS), preserving whitespace, repeated tokens and emoji, and a shared token-selection state. Use accessible semantic controls, readable legends, responsive navigation and meaningful empty states. Add Vitest/React Testing Library tests for state, error handling, rendering, counts, and filtering options. Run lint/test/build and check API integration where possible; update status. No commit/push.
```

## Phase 4 — NPM, AMZ, SMW and TSND module pages

```text
Implement Phase 4. Read AGENTS.md and specs, reuse the existing state and annotation components. Build Morphological Analysis (NPM): word table, lemma vs stem, actual grammatical features, limited teaching-lexicon segments with derivation/inflection labels and honest unavailable state. Build POS Tagging (AMZ): coarse and fine tags, interactive category filter, distribution, tag explanations. Build Chunking (SMW): actual NP/VP/PP boundaries, bracket view, IOB table, displayed grammar and explanation of simplified rules and unchunked tokens. Build NER (TSND): exact highlighted spans, label filters, entity occurrence and unique counts, category definitions, table and unknown label handling. Every page has theory, method, interactive result, application and limitations. Build shared Word Inspector for any selected token by ID including all six annotations and null states. Do not recalculate linguistic results in frontend or use mock data in runtime. Add tests for repeated tokens/entities, inspector, unknown labels, absent chunks/entities and consistent counts. Run lint/test/build and report blockers. Update status. No commit/push.
```

## Phase 5 — pipeline, presentation and polish

```text
Implement Phase 5. Read AGENTS.md and specs. Add conceptual NLP Pipeline page showing stopwords as an independent branch, original Doc feeding morphology/POS/NER and POS feeding chunking, and actual installed model component order; navigation to module results must preserve analysis. Add About page with project title, presenter assignments, technologies, limitations and version information. Implement a projector-friendly presentation toggle with keyboard-friendly exit, larger text, collapsible sidebar and accessible contrast. Polish dashboard and all module layouts for consistent professional visual style, responsive widths, keyboard navigation, reduced motion and no unnecessary external dependencies. Make all five fictional samples available offline. Do not add news scraping, database, auth, chatbot or LLM. If core is stable, optional local JSON export can be added with tests; otherwise defer it. Test 1280x720 and mobile widths in an available browser and record actual evidence or explicitly report browser access limitations. Run frontend and backend checks. Update status and README. No commit/push.
```

## Phase 6 — test and release review

```text
Perform release verification as a careful reviewer. Read AGENTS.md, all specs, demo guide and implementation status. Check every acceptance item against real code and tests. Fix genuine bugs with regression tests, not cosmetic scope expansion. Verify model load, actual NLP output, token/sentence/span alignment including emoji and repeated words, chunk IOB, stopword invariance, all five samples, UI loading/empty/errors, stale response protection and presentation mode. Test an unseen sentence and punctuation-only input. Run backend pytest, frontend lint/typecheck/test/build and, if available, real browser smoke tests against both running servers. Check safe rendering and no runtime network requests. Verify clean-clone install commands if possible without deleting user files; test offline after install if permitted. Create final README with Windows and macOS/Linux commands, pinned dependencies/model versions, API usage, architecture, limitations, troubleshooting and team credit. Update docs/IMPLEMENTATION_STATUS.md with pass/fail/not-run evidence, no fake success. Produce a concise release report listing commands, results, residual risks and any manual checks I must run before class. Do not commit, push, deploy or force-change branches.
```

## Phase 7 — optional final professor-demo rehearsal

```text
Prepare NewsLens for the classroom demonstration only. Review the actual output for every sample using the installed model; update docs/DEMO_GUIDE.md with observed results clearly distinguished from theory examples. Produce a short presenter handoff sequence, one test sentence for each concept, likely questions and technically accurate answers. Verify the demo can be reset and repeated locally. Do not change actual model predictions to match expected examples. Document any differences. If no browser or model is available, state exactly what I need to verify manually. Do not add unrelated features or push changes.
```

## Repair prompt — use if a phase fails

```text
Diagnose the reported failure in this repository. Read AGENTS.md and relevant spec, reproduce using the actual failing command, inspect the smallest relevant code area, identify root cause and implement the smallest correct fix. Preserve API contract and unrelated changes. Add a regression test; rerun relevant tests and report actual output, any environmental blocker and remaining work. Do not hide the error by disabling tests, mocking production analysis or downgrading functionality. Do not commit/push. Error details: [paste sanitized terminal output here].
```
