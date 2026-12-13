# NewsLens

NewsLens is an English-language news analysis project for a computational linguistics classroom. Phase 1 includes a responsive navigation shell, a local spaCy model readiness check, and an API serving five fictional articles. The analysis endpoint, interactive NLP modules, Word Inspector, pipeline visualization, and Presentation Mode are planned for later phases.

## Prerequisites

- Python 3.11 (64-bit)
- Node.js 22.13 or later in the 22 series, or Node.js 24 LTS, with npm
- Internet access for the initial dependency and model installation

The Windows setup was verified with Python 3.11.15, Node.js 24.14.0, and npm 11.16.0. The backend loads spaCy **3.8.21** with **en_core_web_sm 3.8.0**. The model requirements file installs the pinned wheel from the official [spaCy model release](https://github.com/explosion/spacy-models/releases/tag/en_core_web_sm-3.8.0). The app starts and serves its assets locally after setup.

## Windows PowerShell

Start each terminal at the repository root.

**Terminal 1 · Backend**

```powershell
cd backend
py -3.11 -m venv .venv
.\.venv\Scripts\python.exe -m pip install -r requirements.txt -r requirements-dev.txt -r requirements-model.txt
.\.venv\Scripts\python.exe -m uvicorn app.main:app --host 127.0.0.1 --port 8000
```

If Python 3.11 is installed outside the Windows launcher, run its executable directly in place of `py -3.11`.

**Terminal 2 · Frontend**

```powershell
cd frontend
npm.cmd ci
npm.cmd run dev
```

Using `npm.cmd` works with the default PowerShell script policy.

## macOS and Linux

Start each terminal at the repository root.

**Terminal 1 · Backend**

```bash
cd backend
python3.11 -m venv .venv
.venv/bin/python -m pip install -r requirements.txt -r requirements-dev.txt -r requirements-model.txt
.venv/bin/python -m uvicorn app.main:app --host 127.0.0.1 --port 8000
```

**Terminal 2 · Frontend**

```bash
cd frontend
npm ci
npm run dev
```

## Run the local demo

Open [NewsLens](http://127.0.0.1:5173) once both terminals are running. The dashboard shows the model version when the backend is ready. Vite forwards `/api` to port 8000. Both servers bind to loopback by default.

| Endpoint | Result |
| --- | --- |
| [GET /api/health](http://127.0.0.1:8000/api/health) | HTTP 200 with the installed model and version, or HTTP 503 with `MODEL_UNAVAILABLE` and setup guidance |
| [GET /api/samples](http://127.0.0.1:8000/api/samples) | Five fictional articles in technology, education, business, sports, and health |
| [GET /docs](http://127.0.0.1:8000/docs) | Swagger UI with locally served assets |

If health returns `MODEL_UNAVAILABLE`, rerun the pinned requirements install command in the backend virtual environment, then restart Uvicorn. The sample endpoint and Swagger UI remain available while the model is unavailable.

## Verification

From `backend` on Windows, run the checks below. On macOS and Linux, use `.venv/bin/python`.

```powershell
.\.venv\Scripts\python.exe -m pip check
.\.venv\Scripts\python.exe -m ruff check .
.\.venv\Scripts\python.exe -m pytest -q
```

From `frontend` on Windows, run the checks below. On macOS and Linux, use `npm`.

```powershell
npm.cmd run lint
npm.cmd run test
npm.cmd run build
```

The build runs the TypeScript check before Vite bundles the application. With the backend running, `npm.cmd run preview` (or `npm run preview`) serves the built interface on port 4173 and proxies the same API.

## Presenter assignments

| Presenter | Module |
| --- | --- |
| MSP | Tokenization and Stopword Removal |
| NPM | Morphological Analysis |
| AMZ | POS Tagging |
| SMW | Chunking |
| TSND | Named Entity Recognition |

See the [project spec](docs/PROJECT_SPEC.md), [API spec](docs/API_SPEC.md), and [implementation status](docs/IMPLEMENTATION_STATUS.md) for scope and verification evidence.
