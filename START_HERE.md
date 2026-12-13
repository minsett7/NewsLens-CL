# NewsLens — start here

**Interactive NLP-Based News Analysis and Visualization System**

This is a development brief and Codex prompt kit, not a completed web application. It is designed for a five-person computational linguistics presentation. All commands below assume Windows PowerShell unless stated otherwise. Build locally first; use a private GitHub repository if appropriate for your course.

## 1. Install prerequisites

Install Git, Python 3.11 (64-bit), a supported Node.js LTS release (22.12+ in the 22 series, or a newer supported LTS), and a local Codex environment (app, IDE integration, or CLI). Ensure Python and Git are available on PATH. Check:

```powershell
git --version
py -3.11 --version
node --version
npm.cmd --version
```

If using a Codex cloud environment instead, create the repository first, push the starter files, connect/select that repository in Codex, and use its Linux setup commands. Local Windows development is the recommended path for the offline classroom demo. Do not assume a cloud task can access your local files or host a local browser.

## 2. Initialize the repository

Extract the kit into a new folder called `newslens` (the files inside `newslens-starter` must be at the root, not in an extra nested folder). Open PowerShell there.

```powershell
cd C:\Projects\newslens  # change to your actual location
git init -b main
git status
git add AGENTS.md START_HERE.md CODEX_PROMPTS.md .gitignore docs
git diff --cached --stat
git commit -m "docs: initialize NewsLens project specification"
```

If Git requests your identity, set `git config user.name "Your Name"` and `git config user.email "your-email@example.com"` in this repository, then retry. Use your own address or GitHub-provided no-reply address.

On GitHub, create a new empty repository named `newslens` (do not initialize with README, license or gitignore because you already have a local commit). Authenticate with Git Credential Manager or GitHub CLI. Replace OWNER with your username or organization:

```powershell
git remote add origin https://github.com/OWNER/newslens.git
git remote -v
git push -u origin main
git switch -c feat/bootstrap
```

If you already have a repository, clone/open it instead; do not reinitialize or overwrite its existing remote. Never paste credentials into prompts or commit them. The starter has no secrets and the app needs no API key.

## 3. Open Codex and start development

Open the repository folder in your local Codex environment (or run `codex` from the root if the CLI is installed and authenticated). Use the **Master / bootstrap prompt** in `CODEX_PROMPTS.md`. Codex should read `AGENTS.md` and the two specification files in `docs/` before changing code. Run the phase prompts in order, checking results after each. You may run the master alone to begin, but it intentionally stops after scaffolding so you can verify each stage.

After each phase, inspect the changes and tests:

```powershell
git status --short
git diff
# Stage only the files you reviewed; example for Phase 1:
git add backend frontend docs README.md .gitignore
git diff --cached --stat
git diff --cached
git commit -m "feat: bootstrap NewsLens application"
git push -u origin feat/bootstrap
```

Adjust the staged paths to files that actually exist. Open a pull request into main on GitHub, review, and merge when ready. For later phases use a new branch from updated main, e.g. `feat/nlp-engine`, `feat/analysis-ui`, `feat/presentation`, `test/release`. If working alone you can keep one integration branch until all phases are reviewed. Never force-push or overwrite a teammate's changes.

## 4. Run the application once Codex has implemented it

The following is the intended command contract; the starter does not yet contain backend/frontend code. Codex must validate these commands and document the exact tested dependency versions in README.md.

**Terminal A (backend):** from repository root

```powershell
cd backend
py -3.11 -m venv .venv
.\.venv\Scripts\python.exe -m pip install --upgrade pip
.\.venv\Scripts\python.exe -m pip install -r requirements.txt -r requirements-dev.txt
.\.venv\Scripts\python.exe -m spacy download en_core_web_sm
.\.venv\Scripts\python.exe -m spacy validate
.\.venv\Scripts\python.exe -m uvicorn app.main:app --host 127.0.0.1 --port 8000
```

Use the locked model installation command in the generated README on subsequent fresh installs if available. Model download and package installation need internet once; they must never run as part of startup. No NLTK corpus download is required for the selected stemming and chunking algorithms.

**Terminal B (frontend):** from repository root

```powershell
cd frontend
npm.cmd ci
npm.cmd run dev -- --host 127.0.0.1 --port 5173 --strictPort
```

Open `http://127.0.0.1:5173`. API docs: `http://127.0.0.1:8000/docs`. Health: `http://127.0.0.1:8000/api/health`. The frontend uses a Vite proxy for `/api` during development. Do not expose the local demo to the network by default. On macOS/Linux, use `python3.11` instead of `py -3.11`, `.venv/bin/python` instead of the Windows interpreter path, and `npm` instead of `npm.cmd`.

## 5. Verify before presentation

From `backend` run `.\.venv\Scripts\python.exe -m pytest -q`. From `frontend` run `npm.cmd run lint`, `npm.cmd run test`, `npm.cmd run build`. Test a fresh clone using the README, then disconnect internet and retest the full demo. Keep both terminals running. Save local copies of the sample articles; the app must include them as built-in examples. Practice with a projector-sized view and an unseen sentence. If the model misses an entity or tags a word unexpectedly, explain that it is a statistical prediction rather than silently changing the result.

## Reading order

- `AGENTS.md` — persistent engineering rules for Codex.
- `docs/PROJECT_SPEC.md` — features, architecture, NLP algorithms, UI, team roles, acceptance criteria.
- `docs/API_SPEC.md` — exact proposed API contract and invariants.
- `CODEX_PROMPTS.md` — master and six incremental copy/paste prompts, including release review.
- `docs/DEMO_GUIDE.md` — fictional articles, presenter sequence, expected illustrative results and Q&A.
