import { Link, Route, Routes } from 'react-router-dom'
import { Layout } from './components/Layout'
import { modules, projectPages } from './navigation'
import { Dashboard } from './pages/Dashboard'

function Placeholder({ title, description, presenter }: { title: string; description?: string; presenter?: string }) {
  return (
    <>
      <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">{title}</h1>
      {presenter && <p className="mt-3 text-sm font-semibold text-teal-deep">Presenter {presenter}</p>}
      {description && <p className="mt-3 max-w-xl leading-relaxed text-muted">{description}</p>}
      <p className="mt-6 rounded-xl border border-line bg-white p-5 text-muted">
        Placeholder page for Phase 1. This feature will be added in a later phase.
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
    <Routes>
      <Route element={<Layout />}>
        <Route index element={<Dashboard />} />
        {modules.map(({ path, ...page }) => (
          <Route key={path} path={path} element={<Placeholder {...page} />} />
        ))}
        {projectPages.map(({ path, title }) => (
          <Route key={path} path={path} element={<Placeholder title={title} />} />
        ))}
        <Route path="*" element={<NotFound />} />
      </Route>
    </Routes>
  )
}
