# NewsLens implementation status

## Phase 1 · Bootstrap

- [x] Read repository instructions and project, API, and demo specifications. The working tree was clean before implementation.
- [x] Added the FastAPI skeleton, response schemas, dependency pins, and tests.
- [x] Configured startup to load the installed English spaCy model once per backend process. Model load failure returns a structured 503 while samples and docs stay available.
- [x] Added the health endpoint, five fictional samples from local JSON, and locally served Swagger assets.
- [x] Added React, TypeScript, Vite, Tailwind CSS, React Router, and the npm lockfile.
- [x] Configured the loopback Vite API proxy for development and build preview.
- [x] Added the responsive dashboard and navigation with explicitly labeled module, pipeline, and About placeholders.
- [x] Removed presenter labels and initials from the dashboard cards and module pages.
- [x] Documented Windows PowerShell and macOS/Linux setup in the README.

## Verification

Windows PowerShell with Python 3.11.15, Node.js 24.14.0, and npm 11.16.0. Python 3.11 was provisioned in an ignored workspace directory for this machine. The public setup commands use a standard backend virtual environment. macOS and Linux commands were documented but were not exercised here.

| Check | Result |
| --- | --- |
| `python -m pip install -r requirements.txt -r requirements-dev.txt -r requirements-model.txt` | Installed pinned packages, including spaCy 3.8.21 and en_core_web_sm 3.8.0, on Python 3.11.15 |
| `python -m pip check` | Passed |
| `python -m ruff check .` | Passed |
| `python -m pytest -q` | 4 passed, including real model startup and a simulated model load failure |
| `npm.cmd ci --no-audit --no-fund` | Passed, 275 packages installed from the final lockfile |
| `npm.cmd run lint` | Passed |
| `npm.cmd run test` | 5 passed |
| `npm.cmd run build` | TypeScript and Vite both passed |
| Loopback Uvicorn, Vite dev server, and Vite preview | Direct health and both proxies returned `en_core_web_sm` 3.8.0. Both proxies served five fictional samples. |
| Chromium 149.0.7827.55 | Dashboard at 1280×720 and 320×700, mobile navigation at 390×844, keyboard open/close and focus, preview deep link, and Swagger all passed. Browser requests were restricted to loopback during the check, and the pages attempted no external requests. |

Verification used in-workspace npm cache and temporary directories. npm warned about its local approval setting for the esbuild install script. Lint, tests, and the build passed.

## Files added

| Area | Files |
| --- | --- |
| Backend | `backend/app/__init__.py`, `main.py`, `schemas.py`, `data/samples.json`, `backend/requirements.txt`, `requirements-dev.txt`, `requirements-model.txt`, `backend/tests/test_api.py` |
| Frontend configuration | `frontend/package.json`, `package-lock.json`, `tsconfig.json`, `vite.config.ts`, `eslint.config.js`, `index.html` |
| Frontend source | `frontend/src/main.tsx`, `App.tsx`, `navigation.ts`, `styles.css`, `api/health.ts`, `components/Layout.tsx`, `components/ModelStatus.tsx`, `pages/Dashboard.tsx`, `tests/setup.ts`, `tests/App.test.tsx` |
| Documentation | `README.md`, `docs/IMPLEMENTATION_STATUS.md` |

## Phase 2 · NLP backend core

- [x] Added `POST /api/analyze` with typed input, normalized stopword options, and a typed response.
- [x] Analyze the original text once per request with the loaded spaCy model. Tokens, sentences, chunks, and entities share Unicode code-point offsets and token IDs.
- [x] Return an independent stopword view, model lemmas and grammatical features, POS tags, Porter stems, limited POS-guarded teaching segments, sentence-local flat chunks with matching IOB tags, and model entity spans.
- [x] Return safe validation, missing-model, and internal-error responses without logging article content.
- [x] Documented analysis requests and the current browser scope in the README.

### Phase 2 verification

Windows PowerShell, Python 3.11.15, spaCy 3.8.21, en_core_web_sm 3.8.0, and NLTK 3.9.2. Phase 2 used the existing dependency pins.

| Check | Result |
| --- | --- |
| `python -m pytest -q` | 35 passed. Coverage includes one real model pass, Unicode offsets, repeated entities, empty and malformed requests, filtering independence, morphology, chunk grammar and IOB, missing-model behavior, and safe errors. |
| `python -m pip check`, `python -m ruff check .`, `python -m ruff format --check app tests` | Passed |
| `npm.cmd run lint`, `npm.cmd run test`, `npm.cmd run build` | Passed. Five frontend tests passed and the build passed TypeScript and Vite. |
| Fresh loopback Uvicorn process | All five fictional samples and an unseen Unicode input returned analysis. The technology example returned 12 tokens, 5 chunks, and 3 entity mentions. The median over 7 warmed loopback requests for that example was 25.0 ms on this machine. |

Phase 2 changed `backend/app/main.py`, `backend/app/schemas.py`, `backend/tests/test_api.py`, and the two setup and status documents. It added `backend/app/errors.py`, `backend/app/nlp/`, and backend tests for the analysis API, grammar, and morphology.

## Phase 3 · Dashboard, Tokenization, and Stopword Removal

- [x] Connected the dashboard to the local sample and analysis endpoints using typed requests and validated responses. Added a Unicode code-point counter, analysis summary, loading states, and error recovery.
- [x] Shared the draft, response, filters, and selected token across routes in memory. Draft edits mark previous results as stale. Clear resets the workspace. Requests time out after 10 seconds, and edits and Clear cancel pending requests.
- [x] Built a Tokenization page with token and sentence views, code-point offsets, kind counts, and keyboard-selectable token annotations.
- [x] Built a Stopword Removal page with original and normalized text, filter counts, reasons for removal or exclusion, custom Add and Keep lists, and a punctuation and symbol toggle. Apply filters submits the original article to the local backend.
- [x] Preserved original whitespace and repeated token positions in both annotated views.

### Phase 3 verification

| Check | Result |
| --- | --- |
| `npm.cmd run lint`, `npm.cmd run test`, `npm.cmd run build` | Frontend lint, TypeScript, and Vite build passed. 13 tests passed, including navigation, Unicode alignment, stale requests, validation, filtering, safe text rendering, and timeouts. |
| `python -m pip check`, `python -m ruff check .`, `python -m pytest -q` | Passed. All 35 backend tests passed. |
| Chromium 149.0.7827.55 with fresh Vite and Uvicorn processes | Five sample choices loaded. The technology sample displayed 12 tokens. Navigating reused the response, filter changes submitted the same original article, and emoji, repeated tokens, and line breaks preserved their positions. Checked 1280×720, 390×844, and 320×700. The tested pages made zero external requests. |

Phase 3 changed `frontend/src/App.tsx`, `frontend/src/pages/Dashboard.tsx`, `frontend/src/tests/App.test.tsx`, the README, and this status file. It added the typed API client and validators, shared analysis state, reusable annotation and result components, both module pages, and analysis UI tests. No new dependencies were needed.

## Phase 4 · Remaining module pages and Word Inspector

- [x] Added Morphological Analysis with response lemmas, Porter stems, grammatical features, and limited teaching segments. Missing values are shown explicitly.
- [x] Added POS Tagging with coarse and fine tags, a count distribution, and a category filter.
- [x] Added Chunking with bracketed phrase spans, the backend grammar, and a fine POS and IOB table that includes unchunked tokens.
- [x] Added Named Entity Recognition with exact article highlights, mention and unique counts, category definitions, and label filters. Repeated mentions and unfamiliar label codes remain visible.
- [x] Added a Word Inspector to all six module pages. It selects tokens by ID, shows all six annotations, keeps the selection across navigation, and restores keyboard focus when closed.

### Phase 4 verification

| Check | Result |
| --- | --- |
| `npm.cmd run lint`, `npm.cmd run test`, `npm.cmd run build` | Passed. All 18 frontend tests passed, including repeated tokens and mentions, unknown labels, count and filter consistency, null chunk and entity states, and inspector focus. TypeScript and Vite build passed. |
| `python -m pip check`, `python -m ruff check .`, `python -m pytest -q` | Passed. All 35 backend tests passed. |
| Chromium 149.0.7827.55 with fresh Vite and Uvicorn processes | Checked live lemmas and stems, POS filtering, bracket spans and IOB, repeated entity highlights, and keyboard inspector focus. Navigation and filters reused the analysis result. Checked desktop at 1280×720 and mobile at 390×844 and 320×700. The tested pages made zero external requests. |

Phase 4 added the Morphology, POS Tagging, Chunking, and Entities pages, shared category and token fields, and the Word Inspector. It updated module routing, shared token-selection state, article annotations, and result tables. It also added module UI fixtures and tests and updated the README. The frontend reads the existing backend contract and uses the same dependencies.

## Phase 5 · Pipeline, About, and Presentation Mode

- [x] Added an interactive Pipeline diagram with a separate stopword branch and the fine POS-to-chunk dependency. All six module links use the shared response. The page shows the actual spaCy component order and model version after an analysis.
- [x] Added an About page with project purpose, tools, limitations, and runtime versions. It credits the student team collectively, following the earlier request to remove presenter labels.
- [x] Added Presentation Mode with larger typography, stronger contrast, a collapsed sidebar, and a persistent exit control. The keyboard-accessible drawer stays available at desktop and mobile widths.
- [x] Verified the same draft and analysis survive mode changes and navigation. Route changes reset the page scroll so the presentation header stays above the page heading.
- [x] Verified all five fictional samples with the browser limited to local requests. Updated the README with the presentation controls.

### Phase 5 verification

| Check | Result |
| --- | --- |
| `npm.cmd run lint`, `npm.cmd run test`, `npm.cmd run build` | Passed on a standalone frontend run. All 22 tests passed, and TypeScript and Vite built successfully. |
| `python -m pip check`, `python -m ruff check .`, `python -m pytest -q` | Passed. All 35 backend tests passed. |
| Chromium 149.0.7827.55 with fresh Vite and Uvicorn processes | Passed at 1280×720, 390×844, and 320×700. The projector heading increased from 36 px to 44 px. The browser analyzed all five local samples, reused results on all six module links, and verified keyboard entry, drawer dismissal, and exit. External browser requests were blocked and none were attempted. |

Phase 5 added the Pipeline and About pages and their UI tests. It updated shared navigation, presentation styles, dashboard copy, the README, and this status file. The phase uses the existing sample endpoint, analysis metadata, and dependency set.

## Phase 6 · Release verification

Fresh Windows clone of commit `35f20d5`. Setup started without a backend virtual environment or frontend dependencies, and the checkout path contained spaces. Verification used Python 3.11.15, Node.js 24.14.0, npm 11.16.0, spaCy 3.8.21, and the English model `en_core_web_sm` 3.8.0.

| Check | Result |
| --- | --- |
| Windows `setup-newslens.bat` and `python -m pip check` | Passed. Setup created the environment, installed the model, and installed 275 npm packages. npm reported an esbuild postinstall approval warning. The build succeeded. |
| `python -m ruff check .` and `python -m ruff format --check app tests` | Passed. All 13 Python files were formatted. |
| `python -m pytest -q` | 35 passed. The integration tests loaded the real English model and simulated a missing model to verify the structured 503 and setup message. |
| `npm.cmd run lint`, `npm.cmd run typecheck`, `npm.cmd run test`, and `npm.cmd run build` | Passed. All 22 frontend tests passed. TypeScript and Vite produced a production build. |
| Loopback HTTP with fresh Uvicorn and Vite processes | Passed. Model readiness, the sample list, and analysis all worked through the Vite proxy. Alternate ports kept the existing local servers available. |
| Chromium 149.0.7827.55 and offline guards | Passed at 1280×720 and 390×844 with keyboard navigation. Browser HTTP and WebSocket routing and Python and Node socket guards allowed loopback only. The app and local Swagger worked, and the guards detected zero external connection attempts. |
| macOS/Linux setup and host-wide network disconnect | Not run. Phase 6 tested Windows with process and browser network guards. |

### Acceptance review

| Acceptance item | Result and evidence |
| --- | --- |
| One analysis powers all six modules | Passed. Browser navigation through every Pipeline link reused the same response. |
| Offsets, repeated tokens, and counts reconcile | Passed. Checked source slices, sentence membership, count distributions, and filter partitions for the five samples and additional inputs. Chromium preserved an emoji, blank lines, and repeated words. |
| Stopword overrides preserve linguistic predictions | Passed. Adding and keeping words and changing punctuation exclusion changed the filtered view. Sentence, chunk, entity, POS, and grammatical annotations matched the default response. |
| Lemmas, stems, grammatical features, and teaching segments stay distinct | Passed. Verified with the real sample output and the morphology and inspector tests. |
| Chunks follow the grammar and match IOB | Passed. Checked non-overlap, sentence boundaries, token IDs, and B/I/O correspondence against returned spans. |
| Entity predictions and repeated occurrences are represented | Passed. The browser showed repeated mentions at separate offsets, and frontend tests covered unfamiliar label codes. |
| Word Inspector uses token IDs and handles absent annotations | Passed. Keyboard selection chose the second repeated token by ID. Unit tests covered unavailable chunk and entity fields. |
| Educational module views and keyboard Presentation Mode | Passed. Reviewed method and limitation copy. Chromium verified entry, drawer dismissal, exit, and focus restoration. |
| Invalid inputs, safe rendering, and visible errors | Passed. Checked blank, whitespace-only, and over-limit rejection, the exact 10,000-code-point boundary, an unseen sentence, punctuation-only input, and literal HTML-like text. Browser checks covered empty, loading, clear, and network failure and retry. Frontend tests covered late response protection. |
| Fresh install, automated checks, and offline demo workflow | Passed on Windows under the conditions above. The full laptop and projector rehearsal remains a classroom check. |

The technology sample returned 12 tokens, 5 chunks, and 3 entity mentions. The median response time was 27.4 ms across seven warmed loopback requests on this machine. The results describe the tested model and inputs. The release review found no application bugs that required changes.

## Classroom presentation guide

- Expanded the 14-minute walkthrough with presenter handoffs, live controls, observed outputs for all five samples, and a backup input for each module. [Classroom demo guide](DEMO_GUIDE.md)
- Verified that the local FastAPI test client reported the model ready, analyzed all five samples, returned identical results on a repeated request, and kept linguistic annotations consistent across changes to the stopword settings.
- Re-ran dependency checks, Ruff, 35 backend tests, ESLint, 22 frontend tests, TypeScript checking, and Vite production bundling. All passed. To work around cache directory permissions, Ruff and pytest ran without caches, Vitest used the Vite runner and a workspace temporary directory, and Vite bundled in memory.

## Classroom concepts and process PDF

- Added a 13-page classroom companion with a request flow diagram, one worked section per NLP module, an aligned Technology sample reference, the Word Inspector, the presenter sequence, and backup inputs. [NewsLens NLP concepts and process guide](../output/pdf/NewsLens-NLP-Concepts-and-Process-Guide.pdf)
- Checked the five built-in samples, backup inputs, Unicode slices, repeatability, and unchanged linguistic annotations across four filter variants using the local FastAPI test client with spaCy 3.8.21, `en_core_web_sm` 3.8.0, and NLTK 3.9.2.
- Rendered and visually reviewed all 13 pages. Verified extractable technical examples, the PDF outline, and all 12 contents links.
- Re-ran `python -B -m pytest -q -p no:cacheprovider` (35 passed), `python -B -m ruff check --no-cache .` (passed), `npm.cmd run lint` and `npm.cmd run typecheck` (passed), and `npm.cmd run test -- --configLoader runner` (22 passed). The default Vite build output could not be cleared due to a workspace permission error. `npm.cmd run build -- --configLoader runner --outDir ../tmp/pdfs/vite-build` passed using a temporary output directory.

## Phase 7 · Classroom rehearsal

- Ran all five built-in samples, the six backup sentences, the Unicode example, and the fallback question prompt through the installed FastAPI backend with spaCy 3.8.21, `en_core_web_sm` 3.8.0, and NLTK 3.9.2. Checked the original-text slices for tokens, sentences, chunks, and entities.
- Verified that the default Technology result repeats exactly and that the tested stopword overrides preserve the POS distribution, chunks, and entities. Updated the guide with the full observed entity spans, the Education chunk and entity boundary comparison, and the emoji example. [Classroom demo guide](DEMO_GUIDE.md)
- Rehearsed all six module handoffs and the Word Inspector in Chromium 149.0.7827.55 at 1280×720 with live Vite and FastAPI servers. Verified the presentation drawer and keyboard exit at 390×844. The browser attempted no external requests.
- Verified that **Clear** removed the draft, sample choice, result, filter overrides, and selected token. Reloading the Technology sample through the dashboard returned the same complete analysis.

## Interactive classroom presentation

- Added a standalone, 12-slide HTML deck with speaker notes, a slide overview, keyboard navigation, fullscreen presentation mode, and interactive explanations for the dashboard, local request flow, six NLP modules, and Word Inspector. [Interactive NewsLens presentation](../output/presentation/NewsLens-Interactive-Presentation.html)
- Captured all five built-in samples and five teaching inputs from the local FastAPI endpoint. Checked exact span slices and compared the slide's stopword calculations with 16 API filter combinations.
- Ran `node --check` on the embedded script. Tested the deck from a local file in Chrome 158.0.8127.108 at 1280×720 and 390×844, including navigation and history, notes, overview, presentation mode, and each module's controls. The offline browser check observed zero external requests. Projector rehearsal remains a classroom check.
- Ruff and all 35 backend tests passed. Frontend lint, all 22 tests, TypeScript checking, and Vite production bundling passed. Vitest used `--configLoader runner` and Vite built into a temporary output directory.

## Local article library

- Added UTF-8 text-file uploads and pasted articles for English news and blogs. Each save writes the original text and all six NLP results into a Git-ignored local JSON record. Reopening an upload hydrates the existing dashboard and module pages from that record.
- Added offline search over saved uploads. Results are ranked by keyword, title, phrase, and entity matches. The listing shows which features matched. [API specification](API_SPEC.md)
- Verified persistence across backend lifespans, duplicate submissions, search ordering and match explanations with the installed spaCy model. All 37 backend tests passed with `python -m pytest -q -p no:cacheprovider`. Ruff passed with `python -m ruff check --no-cache app tests`.
- ESLint, all 23 frontend tests, TypeScript checking, and the Vite production build passed. Headless Chrome at 390×844 uploaded a real text file through the frontend, found it after reload, searched its stored analysis, and opened the saved entity results. The tested page flow made no external network requests.

- Added a six-item fictional demo collection through the existing upload flow. Chrome confirmed that adding it twice creates six records and that both Singapore results rank above London for `Singapore solar research`. Also checked `Bangkok flood warning`, `football`, and reopening a saved demo. ESLint, all 24 frontend tests, TypeScript checking, and the production build passed.

## Before class

- Run the launcher and the technology sample on the presentation laptop with the projector connected.
- Disconnect that laptop from the internet and repeat the demo once.
- Rehearse the handoff and reset before taking an unseen sentence. [Classroom demo guide](DEMO_GUIDE.md)
