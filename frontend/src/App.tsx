import type { ReactNode } from 'react'
import { Link, Route, Routes } from 'react-router-dom'
import { Layout } from './components/Layout'
import { modules } from './navigation'
import { About } from './pages/About'
import { ArticleLibrary } from './pages/ArticleLibrary'
import { Chunking } from './pages/Chunking'
import { Dashboard } from './pages/Dashboard'
import { Entities } from './pages/Entities'
import { Morphology } from './pages/Morphology'
import { Pipeline } from './pages/Pipeline'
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
          <Route path="/library" element={<ArticleLibrary />} />
          <Route path="/pipeline" element={<Pipeline />} />
          <Route path="/about" element={<About />} />
          <Route path="*" element={<NotFound />} />
        </Route>
      </Routes>
    </AnalysisProvider>
  )
}
