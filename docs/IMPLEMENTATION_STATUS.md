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

## Outstanding work

- Phase 4 implements Morphological Analysis, POS Tagging, Chunking, Named Entity Recognition, and the full Word Inspector.
- Later phases implement the pipeline visualization and Presentation Mode.
- Fresh-clone and whole-machine offline rehearsal are part of release verification.
