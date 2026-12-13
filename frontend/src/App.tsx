import type { ReactNode } from 'react'
import { Link, Route, Routes } from 'react-router-dom'
import { Layout } from './components/Layout'
import { modules, projectPages } from './navigation'
import { Dashboard } from './pages/Dashboard'
import { Stopwords } from './pages/Stopwords'
import { Tokenization } from './pages/Tokenization'
import { AnalysisProvider } from './state/AnalysisContext'

const modulePages: Partial<Record<(typeof modules)[number]['path'], ReactNode>> = {
  '/tokenization': <Tokenization />,
  '/stopwords': <Stopwords />,
}

function Placeholder({ title, description }: { title: string; description?: string }) {
  return (
    <>
      <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">{title}</h1>
      {description && <p className="mt-3 max-w-xl leading-relaxed text-muted">{description}</p>}
      <p className="mt-6 rounded-xl border border-line bg-white p-5 text-muted">
        This page is a placeholder. Its interactive view will be added in a later phase.
      </p>
    </>
  )
}

function NotFound() {
  return (
    <>
      <h1 className="text-3xl font-semibold tracking-tight">Page not found</h1>
      <Link to="/" className="mt-4 inline-block font-semibold text-teal-deep underline">Return to dashboard</Link>
    </>
  )
}

export function App() {
  return (
    <AnalysisProvider>
      <Routes>
        <Route element={<Layout />}>
          <Route index element={<Dashboard />} />
          {modules.map(({ path, ...page }) => (
            <Route key={path} path={path} element={modulePages[path] ?? <Placeholder {...page} />} />
          ))}
          {projectPages.map(({ path, title }) => (
            <Route key={path} path={path} element={<Placeholder title={title} />} />
          ))}
          <Route path="*" element={<NotFound />} />
        </Route>
      </Routes>
    </AnalysisProvider>
  )
}
