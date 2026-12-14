import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import { expect, test, vi } from 'vitest'
import type { ArticleUpload } from '../api/types'
import { App } from '../App'
import { analysis } from './analysisFixture'

test('uploads text, shows ranked matches, and reopens the saved analysis', async () => {
  const saved = { id: 'saved-article', title: 'Research news', kind: 'blog', preview: analysis.text }
  const fetchApi = vi.fn(async (url: string, init?: RequestInit) => {
    if (url === '/api/articles' && init?.method === 'POST') return Response.json(saved, { status: 201 })
    if (url === '/api/articles') return Response.json([])
    if (url === '/api/articles/search') {
      return Response.json([{
        ...saved, matched_terms: ['research'], matched_phrases: [], matched_entities: ['singapore'],
      }])
    }
    if (url === '/api/articles/saved-article') {
      return Response.json({ ...saved, saved_at: '2026-12-15T00:00:00Z', analysis })
    }
    if (url === '/api/samples') return Response.json({ samples: [] })
    if (url === '/api/health') return Response.json({ status: 'ready', model: 'en_core_web_sm', model_version: '3.8.0' })
    throw new Error('Unexpected request')
  })
  vi.stubGlobal('fetch', fetchApi)
  const user = userEvent.setup()
  render(<MemoryRouter initialEntries={['/library']}><App /></MemoryRouter>)

  await screen.findByText('Your saved articles will appear here.')
  const file = new File([analysis.text], 'Research news.txt', { type: 'text/plain' })
  Object.defineProperty(file, 'arrayBuffer', {
    value: async () => new TextEncoder().encode(analysis.text).buffer,
  })
  await user.upload(screen.getByLabelText('Upload a UTF-8 .txt file'), file)
  await screen.findByDisplayValue(saved.title)
  expect(screen.getByLabelText('Article text')).toHaveValue(analysis.text)
  await user.selectOptions(screen.getByLabelText('Type'), saved.kind)
  await user.click(screen.getByRole('button', { name: 'Analyze and save' }))
  await screen.findByText('Saved “Research news”.')
  expect(fetchApi).toHaveBeenCalledWith('/api/articles', expect.objectContaining({
    method: 'POST', body: JSON.stringify({ title: saved.title, kind: saved.kind, text: analysis.text }),
  }))

  await user.type(screen.getByRole('searchbox', { name: 'Search terms' }), 'Singapore')
  await user.click(screen.getByRole('button', { name: 'Search' }))
  await screen.findByRole('heading', { name: 'Search results' })
  expect(screen.getByText('singapore', { exact: true })).toBeInTheDocument()
  expect(fetchApi).toHaveBeenCalledWith('/api/articles/search', expect.objectContaining({
    method: 'POST', body: JSON.stringify({ query: 'Singapore' }),
  }))

  await user.click(screen.getByRole('button', { name: 'Open analysis for Research news' }))
  await screen.findByRole('heading', { name: 'Analysis summary' })
  expect(screen.getByLabelText('Article text')).toHaveValue(analysis.text)
  expect(fetchApi.mock.calls.some(([url]) => url === '/api/analyze')).toBe(false)
})

test('adds fictional news and blog samples through the upload API without duplicate cards', async () => {
  const uploads: ArticleUpload[] = []
  vi.stubGlobal('fetch', vi.fn(async (url: string, init?: RequestInit) => {
    if (url === '/api/articles' && init?.method === 'POST' && typeof init.body === 'string') {
      const article: ArticleUpload = JSON.parse(init.body)
      uploads.push(article)
      return Response.json({
        id: article.title, title: article.title, kind: article.kind, preview: article.text,
      }, { status: 201 })
    }
    if (url === '/api/articles') return Response.json([])
    throw new Error('Unexpected request')
  }))
  const user = userEvent.setup()
  render(<MemoryRouter initialEntries={['/library']}><App /></MemoryRouter>)

  await screen.findByText('Your saved articles will appear here.')
  const addSamples = screen.getByRole('button', { name: 'Add demo articles' })
  await user.click(addSamples)
  await screen.findByText(/^Demo articles are ready/)
  expect(uploads.filter(({ kind }) => kind === 'news')).toHaveLength(3)
  expect(uploads.filter(({ kind }) => kind === 'blog')).toHaveLength(3)
  expect(uploads.every(({ text }) => text.length > 0)).toBe(true)
  expect(screen.getAllByRole('heading', { name: /\(demo\)$/ })).toHaveLength(6)

  await user.click(addSamples)
  await screen.findByText(/^Demo articles are ready/)
  expect(screen.getAllByRole('heading', { name: /\(demo\)$/ })).toHaveLength(6)
})

