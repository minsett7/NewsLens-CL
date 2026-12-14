# NewsLens

NewsLens is an English-language news analysis project for a computational linguistics classroom. The local API analyzes an article with spaCy and NLTK and returns all six NLP results in one response. The browser app includes fictional samples, interactive pages for all six modules, a Word Inspector, a pipeline diagram, and Presentation Mode.

## Prerequisites

- Python 3.11 (64-bit)
- Node.js 22.13 or later in the 22 series, or Node.js 24 LTS, with npm
- Internet access for the initial dependency and model installation

Python packages are pinned in `backend/requirements.txt`, `requirements-dev.txt`, and `requirements-model.txt`. The runtime includes FastAPI 0.135.1, Pydantic 2.12.5, spaCy 3.8.21, NLTK 3.9.2, Uvicorn 0.41.0, and `en_core_web_sm` 3.8.0. The model wheel comes from the official [spaCy model release](https://github.com/explosion/spacy-models/releases/tag/en_core_web_sm-3.8.0).

The frontend uses React 19.1.10, React Router 7.18.7, TypeScript 5.9.3, Vite 7.3.8, and Tailwind CSS 4.3.5. The npm lockfile pins the full frontend dependency tree. The Windows setup was verified with Python 3.11.15, Node.js 24.14.0, and npm 11.16.0.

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

The launcher opens separate backend and frontend windows. Once both servers are ready, open [NewsLens](http://127.0.0.1:5173).

From the same checkout, double-click [stop-newslens.bat](stop-newslens.bat) or run this command to close both windows opened by the launcher.

```powershell
.\stop-newslens.bat
```

For servers started in manual terminals, press Ctrl+C in each terminal.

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

### Save and search articles

To try the library without preparing a file, click **Add demo articles**. NewsLens analyzes three fictional news articles and three fictional blog posts and saves their results in your local collection. Try `Singapore solar research`, `Bangkok flood warning`, or `football` to compare matches. Clicking **Add demo articles** again keeps one copy of each sample.

1. Open **Article Library** from the menu or dashboard.
2. Select **News** or **Blog**, enter a title, and upload a UTF-8 `.txt` file or paste up to 10,000 characters.
3. Select **Analyze and save** to store the original text and all six NLP results.
4. Search for a topic or name. For example, `research center in Singapore` can match the words, the phrase, and the named place in different uploads. Select **Open analysis** to view the stored result on the dashboard and explore the six module pages.

Uploads are saved as local JSON files in `backend/article-library/`, which Git ignores. They survive a server restart. Search ranks overlaps in keywords, titles, phrases, and entities in your saved collection. It works offline with the same dependencies as the analyzer.

Open **NLP Pipeline** to follow the shared document through the six modules. After analysis, the diagram links to the current results and shows the installed spaCy component order. **About** shows the project methods and the versions reported with the analysis.

Select **Presentation mode** for larger text and a collapsed sidebar. Use **Menu** to open the full navigation. Press **Esc** to close an open menu, then press **Esc** again to leave Presentation Mode. You can also select **Exit presentation mode** from the top bar. All five fictional samples are served by the local backend after setup.

| Endpoint | Result |
| --- | --- |
| [GET /api/health](http://127.0.0.1:8000/api/health) | HTTP 200 with the installed model and version, or HTTP 503 with `MODEL_UNAVAILABLE` and setup guidance |
| [GET /api/samples](http://127.0.0.1:8000/api/samples) | Five fictional articles in technology, education, business, sports, and health |
| `POST /api/analyze` | Token and sentence spans, stopword filtering, morphology, POS tags, chunks, named entities, and counts |
| `GET /api/articles` and `POST /api/articles` | Browse the local library or save an article and its analysis |
| `POST /api/articles/search` | Ranked matches and the keywords, phrases, and entities that matched |
| `GET /api/articles/{article_id}` | An article and its complete saved analysis |
| [GET /docs](http://127.0.0.1:8000/docs) | Swagger UI with locally served assets |

## Architecture

The React app keeps the active analysis in browser memory. The Article Library stores explicitly saved uploads on the local backend. Vite forwards `/api` requests to the local FastAPI server. FastAPI validates the text, runs the installed spaCy pipeline once, and returns aligned tokens, sentences, and annotations with Unicode code-point offsets.

spaCy supplies token boundaries, lemmas, grammatical features, POS tags, stopword flags, and entity spans. NLTK supplies Porter stems and sentence-level phrase chunking based on the fine POS tags. The teaching lexicon adds morpheme examples for selected words. Stopword filtering derives a separate view from the original tokens, so grammatical and entity annotations keep the original context.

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

On macOS or Linux, you can make the same kind of request with curl.

```bash
curl -sS http://127.0.0.1:8000/api/analyze \
  -H 'Content-Type: application/json' \
  -d '{"text":"Apple opened an office in London."}'
```

Provide 1–10,000 Unicode code points of nonblank text. Optional `options` set `add_stopwords`, `keep_stopwords`, and `exclude_nonwords`. Keep overrides take priority. The filtered view preserves the annotations from the original text, and all offsets refer to the original Unicode code points. The endpoint returns a structured HTTP 422 for invalid input and HTTP 503 if the model is unavailable.

spaCy supplies model predictions, Porter stemming supplies separate text normalization, and teaching morpheme examples apply to a small list of words with matching POS tags. Chunking uses a flat sentence-local grammar. See the [API specification](docs/API_SPEC.md) for the exact response shape.

## Troubleshooting

| What you see | What to check |
| --- | --- |
| `MODEL_UNAVAILABLE` | Install `requirements-model.txt` into the backend virtual environment and restart the backend. The sample list and Swagger remain available during setup. |
| The frontend reports that it cannot reach the local API | Start the backend and check [its health endpoint](http://127.0.0.1:8000/api/health). Vite expects the backend on port 8000. |
| Port 8000 or 5173 is already in use | Close the earlier NewsLens server windows if they are still running, then start both servers. If another app owns a port, free it before starting NewsLens. |
| Windows cannot start Python after the project was moved | Rerun `setup-newslens.bat`. If the Python launcher cannot locate Python 3.11, pass the full path to a working 64-bit Python 3.11 executable. |

## Limitations

The app is designed for English. Model predictions depend on the sentence, chunk rules capture shallow phrases, and morpheme segments cover a limited teaching vocabulary. Removing words such as “not” can change meaning. The demo examples illustrate the outputs, and accuracy would require evaluation against annotated data.

Before class, install the dependencies on the presentation laptop, run the technology sample in Presentation Mode, and repeat the demo after disconnecting the laptop from the internet. [Classroom demo guide](docs/DEMO_GUIDE.md)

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
