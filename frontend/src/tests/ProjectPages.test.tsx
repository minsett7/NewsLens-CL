import { screen, within } from '@testing-library/react'
import { expect, test } from 'vitest'
import { analysis, text } from './analysisFixture'
import { runSample, start } from './analysisHarness'

test('shows the conceptual branches before any analysis and describes when model details appear', async () => {
  const { navigate, analyze } = start()
  await navigate('NLP Pipeline')
  const flow = within(screen.getByRole('figure', { name: 'How the modules share data' }))
  expect(flow.getByText(/independent filtered view/)).toBeInTheDocument()
  expect(flow.getByText(/phrase rules to the fine POS tags/)).toBeInTheDocument()
  expect(flow.getByRole('link', { name: 'Analyze an article to see counts' })).toHaveAttribute('href', '/')
  expect(screen.getByText(/reports its component order with each analysis/)).toBeInTheDocument()
  expect(analyze).not.toHaveBeenCalled()
})

test('shows live pipeline counts and component order, and opens the same analysis on module pages', async () => {
  const { navigate, user, analyze } = start()
  await runSample(user)
  await navigate('NLP Pipeline')

  const flow = within(screen.getByRole('figure', { name: 'How the modules share data' }))
  expect(flow.getByRole('link', { name: 'Tokenization' })).toHaveTextContent('7 tokens · 2 sentences')
  expect(flow.getByRole('link', { name: 'Tokenization' })).toHaveAccessibleDescription(/7 tokens · 2 sentences/)
  expect(flow.getByRole('link', { name: 'Stopword Removal' })).toHaveTextContent('2 stopwords removed')
  expect(flow.getByRole('link', { name: 'Named Entity Recognition' })).toHaveTextContent('0 entity mentions')
  const order = within(screen.getByRole('list', { name: 'Model components in order' }))
  expect(order.getAllByRole('listitem').map((item) => item.querySelector('code')?.textContent)).toEqual(analysis.metadata.pipeline)

  await user.click(flow.getByRole('link', { name: 'Tokenization' }))
  expect(screen.getByRole('group', { name: 'Annotated original text' }).textContent).toBe(text)
  expect(analyze).toHaveBeenCalledTimes(1)
})

test('uses model readiness before analysis and response versions afterward on About', async () => {
  const { navigate, user } = start()
  await navigate('About')
  expect(await screen.findByText('Ready · en_core_web_sm 3.8.0')).toBeInTheDocument()
  expect(screen.getByRole('heading', { name: 'Limitations' })).toBeInTheDocument()
  expect(screen.queryByText(analysis.metadata.nltk_version)).not.toBeInTheDocument()
  await navigate('Dashboard')
  await runSample(user)
  await navigate('About')

  const versions = within(screen.getByRole('region', { name: 'Versions from this analysis' }))
  expect(versions.getByText(analysis.metadata.model + ' ' + analysis.metadata.model_version)).toBeInTheDocument()
  expect(versions.getByText(analysis.metadata.spacy_version)).toBeInTheDocument()
  expect(versions.getByText(analysis.metadata.nltk_version)).toBeInTheDocument()
})

test('collapses the sidebar in presentation mode, keeps the analysis across navigation, and exits with Escape', async () => {
  const { user, analyze } = start()
  await runSample(user)

  await user.click(screen.getByRole('button', { name: 'Presentation mode' }))
  expect(screen.getByRole('main').closest('.presentation-mode')).toBeInTheDocument()
  expect(screen.queryByRole('navigation', { name: 'Main navigation' })).not.toBeInTheDocument()
  const navigation = within(screen.getByRole('navigation', { name: 'Presentation navigation' }))
  await user.click(navigation.getByRole('link', { name: 'NLP Pipeline' }))
  expect(screen.getByRole('heading', { name: 'NLP Pipeline' })).toBeInTheDocument()
  expect(screen.getByRole('button', { name: 'Exit presentation mode' })).toBeInTheDocument()
  expect(screen.getByRole('link', { name: 'Tokenization' })).toHaveTextContent('7 tokens · 2 sentences')

  await user.keyboard('{Escape}')
  expect(screen.getByRole('main').closest('.presentation-mode')).not.toBeInTheDocument()
  expect(screen.getByRole('button', { name: 'Presentation mode' })).toHaveFocus()
  const restored = within(screen.getByRole('navigation', { name: 'Main navigation' }))
  await user.click(restored.getByRole('link', { name: 'Dashboard' }))
  expect(screen.getByLabelText('Article text')).toHaveValue(text)
  expect(analyze).toHaveBeenCalledTimes(1)
})
