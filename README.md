# NewsLens

NewsLens is an English-language news analysis project for a computational linguistics classroom. The local API analyzes an article with spaCy and NLTK and returns all six NLP results in one response. The browser app includes fictional samples, interactive pages for all six modules, a Word Inspector, a pipeline diagram, and Presentation Mode.

## Prerequisites

- Python 3.11 (64-bit)
- Node.js 22.13 or later in the 22 series, or Node.js 24 LTS, with npm
- Internet access for the initial dependency and model installation

The Windows setup was verified with Python 3.11.15, Node.js 24.14.0, and npm 11.16.0. The backend loads spaCy **3.8.21** with **en_core_web_sm 3.8.0**. The model requirements file installs the pinned wheel from the official [spaCy model release](https://github.com/explosion/spacy-models/releases/tag/en_core_web_sm-3.8.0). The app starts and serves its assets locally after setup.

## Windows PowerShell

Install the prerequisites above, then run the repository’s [setup-newslens.bat](setup-newslens.bat) from the project root. It creates or repairs the backend virtual environment and installs the pinned Python packages, spaCy model, and frontend dependencies.

```powershell
.\setup-newslens.bat
```

To use a specific 64-bit Python 3.11 installation, pass the full path to its executable.

```powershell
.\setup-newslens.bat 'C:\path\to\Python311\python.exe'
```

After the first-time setup, double-click [start-newslens.bat](start-newslens.bat) or run this command from the repository root.

```powershell
.\start-newslens.bat
```

The launcher opens separate backend and frontend windows. Once both servers are ready, open [NewsLens](http://127.0.0.1:5173). To stop the app, close both windows or press Ctrl+C in each one.

### Manual setup and startup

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

Paste an article or choose a fictional sample and select **Analyze**. Open the module pages to view token boundaries, stopword filtering, word forms, POS tags, phrase chunks, and entity mentions from that response. Select a token in the article or a result table to open the **Word Inspector**. On **Stopword Removal**, apply custom Add and Keep entries or adjust the punctuation and symbol setting.

The article, results, and token selection persist during navigation. Editing the draft keeps the previous result visible with a warning until a new analysis succeeds.

Open **NLP Pipeline** to follow the shared document through the six modules. After analysis, the diagram links to the current results and shows the installed spaCy component order. **About** shows the project methods and the versions reported with the analysis.

Select **Presentation mode** for larger text and a collapsed sidebar. Use **Menu** to open the full navigation. Press **Esc** to close an open menu, then press **Esc** again to leave Presentation Mode. You can also select **Exit presentation mode** from the top bar. All five fictional samples are served by the local backend after setup.

| Endpoint | Result |
| --- | --- |
| [GET /api/health](http://127.0.0.1:8000/api/health) | HTTP 200 with the installed model and version, or HTTP 503 with `MODEL_UNAVAILABLE` and setup guidance |
| [GET /api/samples](http://127.0.0.1:8000/api/samples) | Five fictional articles in technology, education, business, sports, and health |
| `POST /api/analyze` | Token and sentence spans, stopword filtering, morphology, POS tags, chunks, named entities, and counts |
| [GET /docs](http://127.0.0.1:8000/docs) | Swagger UI with locally served assets |

If health returns `MODEL_UNAVAILABLE`, rerun the pinned requirements install command in the backend virtual environment, then restart Uvicorn. The sample endpoint and Swagger UI remain available while the model is unavailable.

## Analyze an article

Try `POST /api/analyze` in Swagger UI or run this PowerShell example while the backend is running.

```powershell
$sample = (Invoke-RestMethod http://127.0.0.1:8000/api/samples).samples[0]
$body = @{ text = $sample.text } | ConvertTo-Json
$result = Invoke-RestMethod http://127.0.0.1:8000/api/analyze -Method Post -ContentType 'application/json' -Body $body
$result.stats
$result.tokens | Format-Table id,text,lemma,stem,pos,tag,chunk_iob
$result.entities
```

Provide 1–10,000 Unicode code points of nonblank text. Optional `options` set `add_stopwords`, `keep_stopwords`, and `exclude_nonwords`. Keep overrides take priority. The filtered view preserves the annotations from the original text, and all offsets refer to the original Unicode code points. The endpoint returns a structured HTTP 422 for invalid input and HTTP 503 if the model is unavailable.

spaCy supplies model predictions, Porter stemming supplies separate text normalization, and teaching morpheme examples apply to a small list of words with matching POS tags. Chunking uses a flat sentence-local grammar. See the [API specification](docs/API_SPEC.md) for the exact response shape.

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
