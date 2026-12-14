import type { AnalysisResponse, AnalyzeRequest, ArticleMatch, ArticleSummary, ArticleUpload, Sample } from './types'
import { isAnalysisResponse, isArticleMatch, isArticleSummary, isRecord, isSample, isStoredArticle } from './validation'

export const REQUEST_TIMEOUT_MS = 10_000

async function requestJson(path: string, signal: AbortSignal, init?: RequestInit): Promise<unknown> {
  const controller = new AbortController()
  const abort = () => controller.abort()
  if (signal.aborted) abort()
  else signal.addEventListener('abort', abort, { once: true })

  let timedOut = false
  const timeout = window.setTimeout(() => {
    timedOut = true
    abort()
  }, REQUEST_TIMEOUT_MS)

  try {
    const response = await fetch(path, { ...init, signal: controller.signal })
    const data: unknown = await response.json().catch(() => null)
    if (timedOut) throw new Error()
    if (response.ok) return data

    if (isRecord(data) && isRecord(data.error) && typeof data.error.message === 'string') {
      throw new Error(data.error.message)
    }
    if (response.status === 404 && path === '/api/analyze') {
      throw new Error('The analysis endpoint is unavailable. Restart the backend with the current code.')
    }
    throw new Error('The local API could not complete the request. Check the backend and try again.')
  } catch (error) {
    if (timedOut) throw new Error('The request timed out. Try again or use a shorter article.', { cause: error })
    if (error instanceof TypeError) {
      throw new Error('Could not reach the local API. Check that the backend is running on port 8000.', { cause: error })
    }
    throw error
  } finally {
    window.clearTimeout(timeout)
    signal.removeEventListener('abort', abort)
  }
}

export async function fetchSamples(signal: AbortSignal): Promise<Sample[]> {
  const data = await requestJson('/api/samples', signal)
  if (isRecord(data) && Array.isArray(data.samples) && data.samples.every(isSample)) {
    return data.samples
  }
  throw new Error('The local API returned an invalid sample list.')
}

export async function fetchAnalysis(payload: AnalyzeRequest, signal: AbortSignal): Promise<AnalysisResponse> {
  const data = await requestJson('/api/analyze', signal, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  })
  if (isAnalysisResponse(data) && data.text === payload.text) return data
  throw new Error('The local API returned an invalid analysis response.')
}


async function articleRequest(path: string, signal: AbortSignal, body?: object) {
  return requestJson(path, signal, body && {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  })
}

export async function fetchArticles(query: string, signal: AbortSignal): Promise<(ArticleSummary | ArticleMatch)[]> {
  const data = query
    ? await articleRequest('/api/articles/search', signal, { query })
    : await articleRequest('/api/articles', signal)
  if (Array.isArray(data) && data.every(query ? isArticleMatch : isArticleSummary)) return data
  throw new Error('The local API returned an invalid article list.')
}

export async function uploadArticle(payload: ArticleUpload, signal: AbortSignal) {
  const data = await articleRequest('/api/articles', signal, payload)
  if (isArticleSummary(data)) return data
  throw new Error('The local API returned an invalid saved article.')
}

export async function fetchArticle(id: string, signal: AbortSignal) {
  const data = await articleRequest(`/api/articles/${encodeURIComponent(id)}`, signal)
  if (isStoredArticle(data) && data.id === id) return data
  throw new Error('The local API returned an invalid saved analysis.')
}
