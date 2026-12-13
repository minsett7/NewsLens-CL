import { useEffect, useRef, useState } from 'react'
import { NavLink, Outlet, useLocation } from 'react-router-dom'
import { modules, projectPages } from '../navigation'

const navLinkClass = 'block min-h-10 rounded-lg px-3 py-2 text-sm leading-5 text-slate-100 hover:bg-white/10 focus-visible:outline-mint aria-[current=page]:bg-mint aria-[current=page]:font-semibold aria-[current=page]:text-navy'
const headerLinkClass = 'inline-flex min-h-11 items-center rounded-lg px-3 font-semibold text-teal-deep hover:bg-mint aria-[current=page]:bg-mint aria-[current=page]:underline'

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
  const [presentation, setPresentation] = useState(false)
  const drawer = useRef<HTMLDialogElement>(null)
  const main = useRef<HTMLElement>(null)
  const presentationToggle = useRef<HTMLButtonElement>(null)
  const { pathname } = useLocation()
  const previousPath = useRef(pathname)

  useEffect(() => {
    if (previousPath.current !== pathname) {
      previousPath.current = pathname
      if (drawer.current?.open) drawer.current.close()
      main.current?.focus({ preventScroll: true })
      if (document.scrollingElement) document.scrollingElement.scrollTop = 0
    }
  }, [pathname])

  useEffect(() => {
    if (typeof window.matchMedia !== 'function') return
    const desktop = window.matchMedia('(min-width: 48rem)')
    const closeOnDesktop = () => {
      if (!presentation && desktop.matches && drawer.current?.open) drawer.current.close()
    }
    desktop.addEventListener('change', closeOnDesktop)
    return () => desktop.removeEventListener('change', closeOnDesktop)
  }, [presentation])

  useEffect(() => {
    if (!presentation) return
    function exitOnEscape(event: KeyboardEvent) {
      if (event.key !== 'Escape' || event.defaultPrevented || drawer.current?.open) return
      event.preventDefault()
      setPresentation(false)
      presentationToggle.current?.focus()
    }
    window.addEventListener('keydown', exitOnEscape)
    return () => window.removeEventListener('keydown', exitOnEscape)
  }, [presentation])

  return (
    <div className={presentation ? 'presentation-mode min-h-dvh' : 'min-h-dvh md:grid md:grid-cols-[15rem_minmax(0,1fr)]'}>
      <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-30 focus:rounded-lg focus:bg-white focus:p-3">
        Skip to content
      </a>

      {!presentation && (
        <aside className="hidden bg-navy px-4 py-6 text-white md:sticky md:top-0 md:block md:h-dvh md:overflow-y-auto">
          <div className="mb-8 px-3"><Brand /></div>
          <Navigation />
        </aside>
      )}

      <dialog
        ref={drawer}
        id="navigation-drawer"
        aria-labelledby="drawer-heading"
        className={'m-0 h-dvh max-h-none w-[min(18rem,90vw)] max-w-none overflow-y-auto bg-navy p-4 text-white backdrop:bg-navy/60 ' + (presentation ? '' : 'md:hidden')}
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
        <header className={'flex min-h-16 flex-wrap items-center justify-between gap-x-3 gap-y-2 border-b border-line bg-white px-4 py-2 sm:px-8 ' + (presentation ? 'sticky top-0 z-20' : '')}>
          {presentation ? (
            <>
              <span className="text-lg font-semibold tracking-tight">NewsLens</span>
              <nav aria-label="Presentation navigation" className="hidden items-center gap-2 lg:flex">
                <NavLink to="/" end className={headerLinkClass}>Dashboard</NavLink>
                <NavLink to="/pipeline" className={headerLinkClass}>NLP Pipeline</NavLink>
              </nav>
            </>
          ) : (
            <>
              <span className="text-lg font-semibold tracking-tight md:hidden">NewsLens</span>
              <span className="hidden text-sm font-semibold text-muted md:inline">Computational linguistics</span>
            </>
          )}
          <div className="flex items-center gap-2">
            <button
              type="button"
              aria-haspopup="dialog"
              aria-controls="navigation-drawer"
              onClick={() => drawer.current?.showModal()}
              className={'min-h-11 cursor-pointer rounded-lg px-3 text-sm font-semibold text-teal-deep hover:bg-mint ' + (presentation ? '' : 'md:hidden')}
            >
              Menu
            </button>
            <button
              ref={presentationToggle}
              type="button"
              aria-label={presentation ? 'Exit presentation mode' : 'Presentation mode'}
              aria-keyshortcuts={presentation ? 'Escape' : undefined}
              title={presentation ? 'Exit presentation mode (Esc)' : undefined}
              onClick={() => setPresentation(!presentation)}
              className={'min-h-11 cursor-pointer rounded-lg border px-3 text-sm font-semibold ' + (presentation
                ? 'border-navy bg-navy text-white hover:bg-teal-deep'
                : 'border-line text-teal-deep hover:bg-mint')}
            >
              <span className="sm:hidden">{presentation ? 'Exit presentation' : 'Present'}</span>
              <span className="hidden sm:inline">{presentation ? 'Exit presentation mode' : 'Presentation mode'}</span>
            </button>
          </div>
        </header>
        <main ref={main} tabIndex={-1} id="main" className="mx-auto max-w-6xl px-5 py-8 focus:outline-none sm:px-8 sm:py-10">
          <Outlet />
        </main>
      </div>
    </div>
  )
}
