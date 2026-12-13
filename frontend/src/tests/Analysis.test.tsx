import { act, fireEvent, render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import { expect, test, vi } from 'vitest'
import { fetchAnalysis, REQUEST_TIMEOUT_MS } from '../api/client'
import type { AnalyzeRequest } from '../api/types'
import { App } from '../App'
import { analysis, filtered, sample, text } from './analysisFixture'

function start(reply: (payload: AnalyzeRequest) => Response | Promise<Response> = () => Response.json(analysis)) {
  const analyze = vi.fn(reply)
  vi.stubGlobal('fetch', vi.fn(async (url: string, init?: RequestInit) => {
    if (url === '/api/samples') return Response.json({ samples: [sample] })
    if (url === '/api/health') {
      return Response.json({ status: 'ready', model: 'en_core_web_sm', model_version: '3.8.0' })
    }
    if (url === '/api/analyze' && init?.method === 'POST' && typeof init.body === 'string') {
      return analyze(JSON.parse(init.body))
    }
    throw new Error('Unexpected request')
  }))
  const user = userEvent.setup()
  render(<MemoryRouter><App /></MemoryRouter>)
  const navigation = within(screen.getByRole('navigation', { name: 'Main navigation' }))
  return { analyze, user, navigate: (name: string) => user.click(navigation.getByRole('link', { name })) }
}

async function runSample(user: ReturnType<typeof userEvent.setup>) {
  await screen.findByRole('option', { name: /Lab visit/ })
  await user.selectOptions(screen.getByLabelText('Fictional sample'), 'education')
  await user.click(screen.getByRole('button', { name: 'Analyze' }))
  await screen.findByRole('heading', { name: 'Analysis summary' })
}

test('loads a sample, counts Unicode code points, and reuses the result across modules', async () => {
  const { analyze, user, navigate } = start()
  await runSample(user)

  expect(screen.getByLabelText('Article text')).toHaveValue(text)
  expect(screen.getByText('20 / 10,000 characters')).toBeInTheDocument()
  expect(analyze).toHaveBeenCalledExactlyOnceWith({ text, options: analysis.options })
  const summary = within(screen.getByRole('region', { name: 'Analysis summary' }))
  expect(summary.getByText('7')).toBeInTheDocument()
  expect(summary.getByText('4')).toBeInTheDocument()

  await navigate('Tokenization')
  const original = screen.getByLabelText('Annotated original text')
  expect(original.textContent).toBe(text)
  const firstLab = within(original).getByRole('button', { name: 'lab, token 2, Word' })
  const secondLab = within(original).getByRole('button', { name: 'lab, token 5, Word' })
  secondLab.focus()
  await user.keyboard('{Enter}')
  expect(firstLab).toHaveAttribute('aria-pressed', 'false')
  expect(secondLab).toHaveAttribute('aria-pressed', 'true')
  expect(screen.getByRole('region', { name: 'Selected token' })).toHaveTextContent('Offset [16, 19)')
  await user.click(screen.getByRole('button', { name: 'Sentences' }))
  expect(within(screen.getByRole('list', { name: 'Sentences' })).getAllByRole('listitem')).toHaveLength(2)

  await navigate('Stopword Removal')
  expect(screen.getByLabelText('Filtered text')).toHaveTextContent('lab lab')
  expect(within(screen.getByLabelText('Annotated original text')).getByRole('button', { name: 'lab, token 5, Retained' }))
    .toHaveAttribute('aria-pressed', 'true')
  await navigate('Dashboard')
  expect(screen.getByLabelText('Fictional sample')).toHaveValue('education')
  expect(analyze).toHaveBeenCalledTimes(1)
})

test('preserves the previous result while editing and clears the shared workspace', async () => {
  const { user, navigate } = start()
  await runSample(user)
  fireEvent.change(screen.getByLabelText('Article text'), { target: { value: 'Another article.' } })
  expect(screen.getByText(/Showing the previous analysis/)).toBeInTheDocument()
  await navigate('Tokenization')
  expect(screen.getByText(/Showing the previous analysis/)).toBeInTheDocument()
  expect(screen.getByLabelText('Annotated original text').textContent).toBe(text)
  await user.click(within(screen.getByLabelText('Annotated original text')).getByRole('button', { name: 'lab, token 2, Word' }))

  await navigate('Dashboard')
  expect(screen.getByLabelText('Article text')).toHaveValue('Another article.')
  await user.click(screen.getByRole('button', { name: 'Clear' }))
  expect(screen.getByLabelText('Article text')).toHaveValue('')
  expect(screen.queryByRole('heading', { name: 'Analysis summary' })).not.toBeInTheDocument()
  await navigate('Tokenization')
  expect(screen.getByText('Analyze an article to see results')).toBeInTheDocument()
  expect(screen.queryByRole('region', { name: 'Selected token' })).not.toBeInTheDocument()
})

test('validates custom options and displays the backend filtered view and removal reasons', async () => {
  const { analyze, user, navigate } = start((payload) => Response.json(
    payload.options.exclude_nonwords ? analysis : filtered,
  ))
  await runSample(user)
  await navigate('Stopword Removal')
  expect(screen.getAllByText(/Default stopword · Token/)).toHaveLength(2)
  expect(screen.getAllByText(/Excluded punctuation · Token/)).toHaveLength(2)
  const add = screen.getByLabelText('Add stopwords')
  await user.type(add, 'too many words')
  expect(screen.getByRole('button', { name: 'Apply filters' })).toBeDisabled()
  expect(screen.getByText(/Use single entries/)).toBeInTheDocument()
  fireEvent.change(add, { target: { value: ' Lab ,\n LAB' } })
  await user.type(screen.getByLabelText('Keep words'), 'The')
  await user.click(screen.getByRole('checkbox', { name: 'Exclude punctuation and symbols' }))
  expect(screen.getByText(/Showing the previous analysis/)).toBeInTheDocument()
  await user.click(screen.getByRole('button', { name: 'Apply filters' }))

  expect(await screen.findByText('🙂 The . The .')).toBeInTheDocument()
  expect(analyze).toHaveBeenLastCalledWith({
    text, options: { add_stopwords: ['Lab', 'LAB'], keep_stopwords: ['The'], exclude_nonwords: false },
  })
  expect(screen.getAllByText(/Custom stopword · Token/)).toHaveLength(2)
  expect(screen.queryByText(/Showing the previous analysis/)).not.toBeInTheDocument()
})

test('disables invalid input beyond the Unicode code point limit', async () => {
  const { analyze } = start()
  const input = screen.getByLabelText('Article text')
  fireEvent.change(input, { target: { value: ' \u2003 ' } })
  expect(screen.getByText('Enter a headline or article to analyze.')).toBeInTheDocument()
  expect(screen.getByRole('button', { name: 'Analyze' })).toBeDisabled()
  fireEvent.change(input, { target: { value: '🙂'.repeat(10_000) } })
  expect(screen.getByRole('button', { name: 'Analyze' })).toBeEnabled()
  fireEvent.change(input, { target: { value: '🙂'.repeat(10_001) } })
  expect(screen.getByText('10,001 / 10,000 characters')).toBeInTheDocument()
  expect(screen.getByRole('button', { name: 'Analyze' })).toBeDisabled()
  expect(analyze).not.toHaveBeenCalled()
  await screen.findByRole('option', { name: /Lab visit/ })
})

test('shows model setup errors and clears them when the draft is reset', async () => {
  const message = 'Install the local spaCy model and restart the backend.'
  const { user } = start(() => Response.json({ error: { code: 'MODEL_UNAVAILABLE', message } }, { status: 503 }))
  fireEvent.change(screen.getByLabelText('Article text'), { target: { value: text } })
  await user.click(screen.getByRole('button', { name: 'Analyze' }))
  expect(await screen.findByRole('alert')).toHaveTextContent(message)
  await user.click(screen.getByRole('button', { name: 'Clear' }))
  expect(screen.queryByText(message)).not.toBeInTheDocument()
})

test('ignores late requests after Clear and prevents duplicate submissions', async () => {
  let finish!: (response: Response) => void
  const slow = new Promise<Response>((resolve) => { finish = resolve })
  const next = '<em>New article</em>'
  const { analyze, user, navigate } = start((payload) => payload.text === text ? slow : Response.json({
    ...analysis,
    text: next,
    tokens: [{ ...analysis.tokens[2], id: 0, text: next, start: 0, end: next.length }],
    sentences: [{ id: 0, text: next, start: 0, end: next.length, token_ids: [0] }],
    stats: {
      ...analysis.stats, total_tokens: 1, word_tokens: 1, punctuation_tokens: 0, other_tokens: 0,
      sentence_count: 1, stopword_count: 0, excluded_nonword_count: 0, retained_token_count: 1,
    },
    stopwords: {
      retained_token_ids: [0], removed_stopword_token_ids: [], excluded_nonword_token_ids: [],
      filtered_text: next, removed_percentage: 0,
    },
    pos_distribution: { '': 1 },
  }))
  fireEvent.change(screen.getByLabelText('Article text'), { target: { value: text } })
  await user.click(screen.getByRole('button', { name: 'Analyze' }))
  const pending = screen.getByRole('button', { name: 'Analyzing…' })
  expect(pending).toBeDisabled()
  await user.click(pending)
  expect(analyze).toHaveBeenCalledTimes(1)
  await user.click(screen.getByRole('button', { name: 'Clear' }))
  fireEvent.change(screen.getByLabelText('Article text'), { target: { value: next } })
  await user.click(screen.getByRole('button', { name: 'Analyze' }))
  await screen.findByRole('heading', { name: 'Analysis summary' })
  await act(async () => finish(Response.json(analysis)))

  await navigate('Tokenization')
  const original = screen.getByLabelText('Annotated original text')
  expect(original.textContent).toBe(next)
  expect(original.querySelector('em')).toBeNull()
})

test('rejects malformed successful responses and unreachable API requests', async () => {
  const signal = new AbortController().signal
  const payload = { text, options: analysis.options }
  vi.stubGlobal('fetch', vi.fn(async () => Response.json({ text })))
  await expect(fetchAnalysis(payload, signal)).rejects.toThrow('invalid analysis response')
  vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new TypeError('Network error')))
  await expect(fetchAnalysis(payload, signal)).rejects.toThrow('Could not reach the local API')
})

test('aborts a stalled API request and reports its timeout', async () => {
  vi.useFakeTimers()
  try {
    vi.stubGlobal('fetch', vi.fn((_url, { signal }: RequestInit) => new Promise((_resolve, reject) => {
      signal?.addEventListener('abort', () => reject(new DOMException('Aborted', 'AbortError')), { once: true })
    })))
    const response = expect(fetchAnalysis({ text, options: analysis.options }, new AbortController().signal))
      .rejects.toThrow('The request timed out')
    await vi.advanceTimersByTimeAsync(REQUEST_TIMEOUT_MS)
    await response
  } finally {
    vi.useRealTimers()
  }
})
