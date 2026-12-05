import { useEffect, useRef, useState } from 'react'
import { createRoot, hydrateRoot } from 'react-dom/client'
import { flushSync } from 'react-dom'
import { Page } from './page'
import { animateRoute } from './motion'
import routes from './routes.json'
import './app.css'
import './themes.css'

const dataCache = new Map()
const styleCache = new Map()
const routePath = (path) => path.replace(/\/+$/, '') || '/'

function loadPage(path) {
  const route = routes[routePath(path)] ?? routes['/404']
  if (!dataCache.has(route.slug)) {
    const page = fetch(`/layout/${route.slug}.json`).then((response) => {
      if (!response.ok) throw new Error('HomeIQ page could not load')
      return response.json()
    })
    dataCache.set(route.slug, page)
    page.catch(() => dataCache.delete(route.slug))
  }
  if (!styleCache.has(route.layout)) {
    const sheet = document.createElement('link')
    sheet.rel = 'stylesheet'
    sheet.href = `/layout/${route.layout}.css`
    sheet.media = 'not all'
    sheet.dataset.homeiqLayout = route.layout
    const styled = new Promise((resolve, reject) => {
      sheet.addEventListener('load', resolve, { once: true })
      sheet.addEventListener('error', () => {
        sheet.remove()
        styleCache.delete(route.layout)
        reject(new Error('HomeIQ styles could not load'))
      }, { once: true })
    })
    styleCache.set(route.layout, styled)
    document.head.append(sheet)
  }
  return Promise.all([dataCache.get(route.slug), styleCache.get(route.layout)]).then(([page]) => ({ page, layout: route.layout, slug: route.slug }))
}

function Site({ initial }) {
  const [entry, setEntry] = useState(initial)
  const [error, setError] = useState(null)
  const request = useRef(0)

  useEffect(() => {
    history.scrollRestoration = 'manual'
    let displayedPath = initial && routePath(initial.url.pathname)
    let cancelTransition
    function navigate(url, { restore = null, clicked = false } = {}) {
      const current = ++request.current
      const destination = routePath(url.pathname)
      const movesPage = displayedPath && destination !== displayedPath
      loadPage(destination).then((result) => {
        if (current !== request.current) return
        function commit() {
          if (current !== request.current) return
          if (clicked && url.href !== location.href) {
            history.replaceState({ ...history.state, scroll: window.scrollY }, '')
            history.pushState({}, '', url.href)
          }
          displayedPath = destination
          setEntry({ ...result, url, restore, focus: clicked })
          setError(null)
        }
        cancelTransition?.()
        cancelTransition = movesPage ? animateRoute(() => flushSync(commit)) : undefined
        if (!movesPage) commit()
      }).catch(() => {
        if (current === request.current && !clicked) setError('HomeIQ couldn’t load this page.')
      })
    }
    function click(event) {
      if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
      const link = event.target.closest('a[href]')
      if (!link || link.target || link.hasAttribute('download')) return
      const url = new URL(link.href)
      if (url.origin !== location.origin) return
      event.preventDefault()
      navigate(url, { clicked: true })
    }
    function back(event) {
      navigate(new URL(location.href), { restore: event.state?.scroll ?? null })
    }
    document.addEventListener('click', click)
    window.addEventListener('popstate', back)
    if (initial) {
      const url = new URL(location.href)
      if (url.search || url.hash) setEntry({ ...initial, url })
    } else {
      navigate(new URL(location.href), { restore: history.state?.scroll ?? null })
    }
    return () => {
      request.current++
      cancelTransition?.()
      document.removeEventListener('click', click)
      window.removeEventListener('popstate', back)
    }
  }, [])

  function changePalette(palette) {
    const url = new URL(location.href)
    if (palette) url.searchParams.set('theme', palette)
    else url.searchParams.delete('theme')
    history.replaceState(history.state, '', url.href)
    setEntry((value) => ({ ...value, url }))
  }

  if (error) return <div className="p-8"><p role="alert">{error}</p><a href="/">Return home</a></div>
  return entry ? <Page key={entry.slug} {...entry} onPalette={changePalette} /> : null
}

const container = document.getElementById('main')
const snapshot = document.getElementById('homeiq-page-data')
let initial = null
if (snapshot) {
  const { page, slug, layout, path } = JSON.parse(snapshot.textContent)
  dataCache.set(slug, Promise.resolve(page))
  styleCache.set(layout, Promise.resolve())
  if (path === routePath(location.pathname)) {
    initial = {
      page, slug, layout,
      url: new URL(path, location.origin),
      restore: history.state?.scroll ?? null, preRendered: true,
    }
  }
}
const app = <Site initial={initial} />
const existing = import.meta.hot?.data.root
const reactRoot = existing ?? (initial ? hydrateRoot(container, app) : createRoot(container))
if (import.meta.hot) import.meta.hot.data.root = reactRoot
if (existing || !initial) reactRoot.render(app)
