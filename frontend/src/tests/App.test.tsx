import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import { expect, test, vi } from 'vitest'
import { App } from '../App'

function renderApp(path = '/') {
  return render(
    <MemoryRouter initialEntries={[path]}>
      <App />
    </MemoryRouter>,
  )
}

function mockHealth(body: unknown, status = 200) {
  const fetch = vi.fn(async (url: string) => url === '/api/samples'
    ? Response.json({ samples: [] })
    : Response.json(body, { status }))
  vi.stubGlobal('fetch', fetch)
  return fetch
}

test('shows model readiness returned by the local API', async () => {
  const fetch = mockHealth({ status: 'ready', model: 'en_core_web_sm', model_version: '3.8.0' })

  renderApp()

  expect(await screen.findByText('Ready · en_core_web_sm 3.8.0')).toBeInTheDocument()
  expect(fetch).toHaveBeenCalledWith('/api/health', { signal: expect.any(AbortSignal) })
})

test('displays model setup guidance from the API', async () => {
  const message = 'Install requirements-model.txt, then restart the server.'
  mockHealth({ error: { code: 'MODEL_UNAVAILABLE', message } }, 503)

  renderApp()

  expect(await screen.findByText(message)).toBeInTheDocument()
})

test('displays a helpful message when the backend is unreachable', async () => {
  vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new TypeError('Network error')))

  renderApp()

  expect(await screen.findByText(/Start the backend on port 8000/)).toBeInTheDocument()
})

test('opens module and project pages from navigation and marks the current page', async () => {
  const user = userEvent.setup()
  mockHealth({ status: 'ready', model: 'en_core_web_sm', model_version: '3.8.0' })
  renderApp()

  const presenterText = /\bpresenter\b|\b(?:MSP|NPM|AMZ|SMW|TSND)\b/i
  expect(screen.queryByText(presenterText)).not.toBeInTheDocument()

  const navigation = within(screen.getByRole('navigation', { name: 'Main navigation' }))
  for (const title of [
    'Tokenization',
    'Stopword Removal',
    'Morphological Analysis',
    'POS Tagging',
    'Chunking',
    'Named Entity Recognition',
    'NLP Pipeline',
    'About',
  ]) {
    const link = navigation.getByRole('link', { name: title })
    await user.click(link)
    expect(screen.getByRole('heading', { name: title, level: 1 })).toBeInTheDocument()
    if (title === 'NLP Pipeline') {
      expect(screen.getByRole('figure', { name: 'How the modules share data' })).toBeInTheDocument()
    } else if (title === 'About') {
      expect(screen.getByRole('heading', { name: 'Tools and methods' })).toBeInTheDocument()
    } else {
      expect(screen.getByText('Analyze an article to see results')).toBeInTheDocument()
    }
    expect(screen.queryByText(presenterText)).not.toBeInTheDocument()
    expect(link).toHaveAttribute('aria-current', 'page')
    expect(screen.getByRole('main')).toHaveFocus()
  }

  await user.click(navigation.getByRole('link', { name: 'Dashboard' }))
  expect(screen.getByRole('heading', { name: 'News analysis dashboard' })).toBeInTheDocument()
  await screen.findByText('Ready · en_core_web_sm 3.8.0')
})

test('offers a return path for an unknown route', async () => {
  const user = userEvent.setup()
  mockHealth({ status: 'ready', model: 'en_core_web_sm', model_version: '3.8.0' })
  renderApp('/unknown')

  expect(screen.getByRole('heading', { name: 'Page not found' })).toBeInTheDocument()
  await user.click(screen.getByRole('link', { name: 'Return to dashboard' }))
  expect(await screen.findByText('Ready · en_core_web_sm 3.8.0')).toBeInTheDocument()
})
