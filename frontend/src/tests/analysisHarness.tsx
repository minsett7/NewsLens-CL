import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import { vi } from 'vitest'
import type { AnalyzeRequest, Sample } from '../api/types'
import { App } from '../App'
import { analysis, sample } from './analysisFixture'

export function start(reply: (payload: AnalyzeRequest) => Response | Promise<Response> = () => Response.json(analysis), example = sample) {
  const analyze = vi.fn(reply)
  vi.stubGlobal('fetch', vi.fn(async (url: string, init?: RequestInit) => {
    if (url === '/api/samples') return Response.json({ samples: [example] })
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

export async function runSample(user: ReturnType<typeof userEvent.setup>, example: Sample = sample) {
  await screen.findByRole('option', { name: example.category + ' · ' + example.title })
  await user.selectOptions(screen.getByLabelText('Fictional sample'), example.id)
  await user.click(screen.getByRole('button', { name: 'Analyze' }))
  await screen.findByRole('heading', { name: 'Analysis summary' })
}
