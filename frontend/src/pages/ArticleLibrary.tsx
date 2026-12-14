import { useEffect, useRef, useState, type FormEvent } from 'react'
import { useNavigate } from 'react-router-dom'
import { fetchArticle, fetchArticles, uploadArticle } from '../api/client'
import type { ArticleKind, ArticleMatch, ArticleSummary } from '../api/types'
import { primaryButton, secondaryButton } from '../components/AnalysisUI'
import { librarySamples } from '../data/librarySamples'
import { getTextError, TEXT_LIMIT, useAnalysis } from '../state/analysisState'

const field = 'mt-1 block w-full min-w-0 rounded-lg border border-line bg-paper px-3 py-2'
const card = 'min-w-0 rounded-xl border border-line bg-white p-5 sm:p-6'
const kindLabel: Record<ArticleKind, string> = { news: 'News', blog: 'Blog' }

function errorMessage(error: unknown) {
  return error instanceof Error ? error.message : 'The article library request failed.'
}

export function ArticleLibrary() {
  const navigate = useNavigate()
  const { openSavedAnalysis } = useAnalysis()
  const [articles, setArticles] = useState<(ArticleSummary | ArticleMatch)[]>([])
  const [query, setQuery] = useState('')
  const [shownQuery, setShownQuery] = useState('')
  const [title, setTitle] = useState('')
  const [text, setText] = useState('')
  const [kind, setKind] = useState<ArticleKind>('news')
  const [busy, setBusy] = useState<string | null>('Loading articles…')
  const [error, setError] = useState<string | null>(null)
  const [notice, setNotice] = useState<string | null>(null)
  const active = useRef<AbortController | null>(null)
  const textLength = Array.from(text).length
  const textError = getTextError(text, textLength)
  const hasInvalidTitle = !title.trim() || Array.from(title.trim()).length > 160

  useEffect(() => {
    const request = new AbortController()
    active.current = request
    void fetchArticles('', request.signal).then(
      (entries) => { if (!request.signal.aborted) setArticles(entries) },
      (cause: unknown) => { if (!request.signal.aborted) setError(errorMessage(cause)) },
    ).finally(() => {
      if (active.current === request) {
        active.current = null
        setBusy(null)
      }
    })
    return () => {
      active.current?.abort()
      active.current = null
    }
  }, [])

  async function run(status: string, action: (signal: AbortSignal) => Promise<void>) {
    if (active.current) return
    const request = new AbortController()
    active.current = request
    setBusy(status)
    setError(null)
    setNotice(null)
    try {
      await action(request.signal)
    } catch (cause) {
      if (!request.signal.aborted) setError(errorMessage(cause))
    } finally {
      if (active.current === request) {
        active.current = null
        setBusy(null)
      }
    }
  }

  function search(value: string) {
    void run(value ? 'Searching articles…' : 'Loading articles…', async (signal) => {
      const entries = await fetchArticles(value, signal)
      if (signal.aborted) return
      setArticles(entries)
      setShownQuery(value)
    })
  }

  function loadFile(file: File) {
    void run('Reading file…', async (signal) => {
      if (!file.name.toLowerCase().endsWith('.txt')) throw new Error('Choose a .txt file.')
      if (file.size > TEXT_LIMIT * 4 + 3) throw new Error('Use a file with 10,000 characters or fewer.')
      const bytes = await file.arrayBuffer()
      let contents: string
      try {
        contents = new TextDecoder('utf-8', { fatal: true }).decode(bytes)
      } catch {
        throw new Error('Save the file as UTF-8 text and try again.')
      }
      if (signal.aborted) return
      if (Array.from(contents).length > TEXT_LIMIT) throw new Error('Use a file with 10,000 characters or fewer.')
      setText(contents)
      setTitle((previous) => previous || file.name.slice(0, -4))
    })
  }

  function prependArticle(article: ArticleSummary) {
    setArticles((previous) => [article, ...previous.filter((entry) => entry.id !== article.id)])
  }

  async function showAllArticles(signal: AbortSignal) {
    const entries = await fetchArticles('', signal)
    if (signal.aborted) return
    setArticles(entries)
    setQuery('')
    setShownQuery('')
  }

  function addDemoArticles() {
    void run('Analyzing and saving demo articles…', async (signal) => {
      if (shownQuery) await showAllArticles(signal)
      for (const sample of librarySamples) {
        if (signal.aborted) return
        const saved = await uploadArticle(sample, signal)
        if (!signal.aborted) prependArticle(saved)
      }
      if (!signal.aborted) setNotice('Demo articles are ready. Try searching for “Singapore solar research”.')
    })
  }

  function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (textError || hasInvalidTitle) return
    void run('Analyzing and saving article…', async (signal) => {
      const saved = await uploadArticle({ title: title.trim(), kind, text }, signal)
      if (signal.aborted) return
      setTitle('')
      setText('')
      setNotice(`Saved “${saved.title}”.`)
      if (shownQuery) await showAllArticles(signal)
      else prependArticle(saved)
    })
  }

  function open(id: string) {
    void run('Opening saved analysis…', async (signal) => {
      const article = await fetchArticle(id, signal)
      if (signal.aborted) return
      openSavedAnalysis(article.analysis)
      navigate('/')
    })
  }

  return (
    <div className="space-y-6">
      <header>
        <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">Article library</h1>
        <p className="mt-3 text-muted">Save English news and blogs with their six NLP results. Search your uploads by topic, phrase, or name.</p>
        <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2">
          <button type="button" onClick={addDemoArticles} disabled={busy !== null} className={secondaryButton}>
            Add demo articles
          </button>
          <p className="text-sm text-muted">Analyze and save six fictional news and blog posts.</p>
        </div>
      </header>

      <section className={card} aria-labelledby="library-search-heading">
        <h2 id="library-search-heading" className="text-xl font-semibold">Search uploaded articles</h2>
        <form className="mt-3 flex flex-wrap items-end gap-3" onSubmit={(event) => {
          event.preventDefault()
          search(query.trim())
        }}>
          <div className="min-w-0 flex-1 basis-56">
            <label htmlFor="library-query" className="text-sm font-semibold">Search terms</label>
            <input id="library-query" type="search" value={query} maxLength={300}
              onChange={(event) => setQuery(event.currentTarget.value)}
              placeholder="e.g. research center in Singapore" className={field} />
          </div>
          <button type="submit" disabled={busy !== null} className={primaryButton}>Search</button>
          {shownQuery && (
            <button type="button" disabled={busy !== null} className={secondaryButton}
              onClick={() => { setQuery(''); search('') }}>
              All articles
            </button>
          )}
        </form>
      </section>

      <div aria-live="polite" className="space-y-2 text-sm">
        {busy && <p className="text-muted">{busy}</p>}
        {notice && <p className="rounded-lg bg-mint px-3 py-2 text-teal-deep">{notice}</p>}
        {error && <p role="alert" className="rounded-lg bg-red-50 px-3 py-2 text-red-900">{error}</p>}
      </div>

      <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.2fr)]">
        <section className={card} aria-labelledby="library-upload-heading">
          <h2 id="library-upload-heading" className="text-xl font-semibold">Add an article</h2>
          <form className="mt-4 space-y-4" onSubmit={save}>
            <label className="block text-sm font-semibold">
              Title
              <input value={title} maxLength={160} required disabled={busy !== null} className={field}
                onChange={(event) => setTitle(event.currentTarget.value)} />
            </label>
            <label className="block text-sm font-semibold">
              Type
              <select value={kind} disabled={busy !== null} className={field} onChange={(event) => {
                setKind(event.currentTarget.value === 'blog' ? 'blog' : 'news')
              }}>
                <option value="news">News</option>
                <option value="blog">Blog</option>
              </select>
            </label>
            <label className="block text-sm font-semibold">
              Upload a UTF-8 .txt file
              <input type="file" accept=".txt,text/plain" disabled={busy !== null}
                className={field + ' text-sm file:mr-3 file:rounded file:border-0 file:bg-mint file:px-2 file:py-1 file:text-teal-deep'}
                onChange={(event) => {
                  const file = event.currentTarget.files?.[0]
                  event.currentTarget.value = ''
                  if (file) loadFile(file)
                }} />
            </label>
            <div>
              <label htmlFor="library-text" className="text-sm font-semibold">Article text</label>
              <textarea id="library-text" rows={6} required value={text} disabled={busy !== null} className={field + ' resize-y'}
                onChange={(event) => setText(event.currentTarget.value)}
                aria-describedby="library-text-count"
                placeholder="Paste your article or load it from a file." />
              <p id="library-text-count" className="mt-1 text-sm text-muted">
                {textLength.toLocaleString('en-US')} / {TEXT_LIMIT.toLocaleString('en-US')} characters
              </p>
              {text && textError && <p role="alert" className="mt-1 text-sm text-red-900">{textError}</p>}
            </div>
            <button type="submit" disabled={busy !== null || Boolean(textError) || hasInvalidTitle} className={primaryButton}>
              Analyze and save
            </button>
          </form>
        </section>

        <section className="min-w-0" aria-labelledby="library-results-heading">
          <h2 id="library-results-heading" className="text-xl font-semibold">
            {shownQuery ? 'Search results' : 'Uploaded articles'}
          </h2>
          {shownQuery && <p className="mt-1 wrap-anywhere text-sm text-muted">Matches for “{shownQuery}”</p>}
          {!busy && !error && articles.length === 0 && (
            <p className="mt-3 rounded-xl border border-line bg-white p-4 text-sm text-muted">
              {shownQuery ? 'No uploaded articles matched this search.' : 'Your saved articles will appear here.'}
            </p>
          )}
          <ul className="mt-3 space-y-3">
            {articles.map((article) => (
              <li key={article.id} className={card + ' space-y-3'}>
                <p className="text-sm font-semibold text-teal-deep">{kindLabel[article.kind]}</p>
                <h3 className="wrap-anywhere text-lg font-semibold">{article.title}</h3>
                <p className="wrap-anywhere text-sm leading-relaxed text-muted">{article.preview}</p>
                {'matched_terms' in article && (
                  <dl className="space-y-1 text-sm wrap-anywhere">
                    {([
                      ['Keywords', article.matched_terms],
                      ['Phrases', article.matched_phrases],
                      ['Entities', article.matched_entities],
                    ] as const).map(([label, values]) => values.length > 0 && (
                      <div key={label}>
                        <dt className="inline font-semibold">{label}</dt>{' '}
                        <dd className="inline text-muted">{values.join(', ')}</dd>
                      </div>
                    ))}
                  </dl>
                )}
                <button type="button" onClick={() => open(article.id)} disabled={busy !== null} className={secondaryButton}
                  aria-label={`Open analysis for ${article.title}`}>
                  Open analysis
                </button>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </div>
  )
}
