import { Link } from 'react-router-dom'
import { ModelStatus } from '../components/ModelStatus'
import { modules } from '../navigation'

export function Dashboard() {
  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">News analysis dashboard</h1>
        <p className="mt-3 max-w-xl leading-relaxed text-muted">
          NewsLens is a classroom project about how English natural language processing analyzes news-style text.
        </p>
      </div>

      <ModelStatus />

      <section aria-labelledby="modules-heading">
        <h2 id="modules-heading" className="text-xl font-semibold tracking-tight">NLP modules</h2>
        <p className="mt-1 text-sm leading-relaxed text-muted">The module pages are placeholders in Phase 1.</p>
        <ul className="mt-4 grid gap-3 lg:grid-cols-2">
          {modules.map(({ path, title, description, presenter }) => (
            <li key={path}>
              <Link to={path} className="group block h-full rounded-xl border border-line bg-white p-5 hover:border-teal-deep">
                <h3 className="font-semibold group-hover:text-teal-deep">{title}</h3>
                <p className="mt-1 text-sm leading-relaxed text-muted">{description}</p>
                <p className="mt-3 text-xs font-semibold text-teal-deep">Presenter {presenter}</p>
              </Link>
            </li>
          ))}
        </ul>
      </section>
    </div>
  )
}
