import type { ReactNode } from 'react'
import { Link, Route, Routes } from 'react-router-dom'
import { Layout } from './components/Layout'
import { modules, projectPages } from './navigation'
import { Chunking } from './pages/Chunking'
import { Dashboard } from './pages/Dashboard'
import { Entities } from './pages/Entities'
import { Morphology } from './pages/Morphology'
import { PosTagging } from './pages/PosTagging'
import { Stopwords } from './pages/Stopwords'
import { Tokenization } from './pages/Tokenization'
import { AnalysisProvider } from './state/AnalysisContext'

const modulePages: Record<(typeof modules)[number]['path'], ReactNode> = {
  '/tokenization': <Tokenization />,
  '/stopwords': <Stopwords />,
  '/morphology': <Morphology />,
  '/pos': <PosTagging />,
  '/chunking': <Chunking />,
  '/ner': <Entities />,
}

function Placeholder({ title }: { title: string }) {
  return (
    <>
      <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">{title}</h1>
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
          {modules.map(({ path }) => <Route key={path} path={path} element={modulePages[path]} />)}
          {projectPages.map(({ path, title }) => (
            <Route key={path} path={path} element={<Placeholder title={title} />} />
          ))}
          <Route path="*" element={<NotFound />} />
        </Route>
      </Routes>
    </AnalysisProvider>
  )
}
