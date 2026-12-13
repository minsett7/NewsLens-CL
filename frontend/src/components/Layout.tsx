import { useEffect, useRef } from 'react'
import { NavLink, Outlet, useLocation } from 'react-router-dom'
import { modules, projectPages } from '../navigation'

const navLinkClass = 'block min-h-10 rounded-lg px-3 py-2 text-sm leading-5 text-slate-100 hover:bg-white/10 focus-visible:outline-mint aria-[current=page]:bg-mint aria-[current=page]:font-semibold aria-[current=page]:text-navy'

function Navigation({ close }: { close?: () => void }) {
  return (
    <nav aria-label="Main navigation" className="space-y-5">
      <NavLink to="/" end onClick={close} className={navLinkClass}>Dashboard</NavLink>
      <div>
        <p className="mb-1 px-3 text-xs font-semibold tracking-wide text-slate-300">NLP modules</p>
        <ul>
          {modules.map(({ path, title }) => (
            <li key={path}>
              <NavLink to={path} onClick={close} className={navLinkClass}>{title}</NavLink>
            </li>
          ))}
        </ul>
      </div>
      <ul className="border-t border-white/15 pt-3">
        {projectPages.map(({ path, title }) => (
          <li key={path}>
            <NavLink to={path} onClick={close} className={navLinkClass}>{title}</NavLink>
          </li>
        ))}
      </ul>
    </nav>
  )
}

function Brand() {
  return (
    <div className="flex items-center gap-3">
      <span aria-hidden="true" className="grid size-9 place-items-center rounded-lg bg-mint text-lg font-bold text-teal-deep">N</span>
      <span className="text-xl font-semibold tracking-tight">NewsLens</span>
    </div>
  )
}

export function Layout() {
  const drawer = useRef<HTMLDialogElement>(null)
  const main = useRef<HTMLElement>(null)
  const { pathname } = useLocation()
  const previousPath = useRef(pathname)

  useEffect(() => {
    if (previousPath.current !== pathname) {
      previousPath.current = pathname
      if (drawer.current?.open) drawer.current.close()
      main.current?.focus()
    }
  }, [pathname])

  useEffect(() => {
    if (typeof window.matchMedia !== 'function') return
    const desktop = window.matchMedia('(min-width: 48rem)')
    const closeOnDesktop = () => {
      if (desktop.matches && drawer.current?.open) drawer.current.close()
    }
    desktop.addEventListener('change', closeOnDesktop)
    return () => desktop.removeEventListener('change', closeOnDesktop)
  }, [])

  return (
    <div className="min-h-dvh md:grid md:grid-cols-[15rem_minmax(0,1fr)]">
      <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-10 focus:rounded-lg focus:bg-white focus:p-3">
        Skip to content
      </a>

      <aside className="hidden bg-navy px-4 py-6 text-white md:sticky md:top-0 md:block md:h-dvh md:overflow-y-auto">
        <div className="mb-8 px-3"><Brand /></div>
        <Navigation />
      </aside>

      <dialog
        ref={drawer}
        id="mobile-navigation"
        aria-labelledby="drawer-heading"
        className="m-0 h-dvh max-h-none w-[min(18rem,90vw)] max-w-none overflow-y-auto bg-navy p-4 text-white backdrop:bg-navy/60 md:hidden"
      >
        <div className="mb-6 flex items-center justify-between gap-2">
          <span id="drawer-heading" className="font-semibold">NewsLens navigation</span>
          <button type="button" onClick={() => drawer.current?.close()} className="min-h-11 cursor-pointer rounded-lg px-3 text-sm hover:bg-white/10 focus-visible:outline-mint">
            Close
          </button>
        </div>
        <Navigation close={() => drawer.current?.close()} />
      </dialog>

      <div className="min-w-0">
        <header className="flex min-h-16 items-center justify-between gap-4 border-b border-line bg-white px-5 sm:px-8">
          <span className="text-lg font-semibold tracking-tight md:hidden">NewsLens</span>
          <span className="hidden text-sm font-semibold text-muted md:inline">Computational linguistics</span>
          <button
            type="button"
            aria-haspopup="dialog"
            aria-controls="mobile-navigation"
            onClick={() => drawer.current?.showModal()}
            className="min-h-11 cursor-pointer rounded-lg px-3 text-sm font-semibold text-teal-deep hover:bg-mint md:hidden"
          >
            Menu
          </button>
        </header>
        <main ref={main} tabIndex={-1} id="main" className="mx-auto max-w-6xl px-5 py-8 focus:outline-none sm:px-8 sm:py-10">
          <Outlet />
        </main>
      </div>
    </div>
  )
}
