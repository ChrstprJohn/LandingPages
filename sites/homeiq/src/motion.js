import { useLayoutEffect } from 'react'
import gsap from 'gsap'
import { useGSAP } from '@gsap/react'

gsap.registerPlugin(useGSAP)

const reduced = '(prefers-reduced-motion: reduce)'
let scrollRuntime
let scrollLoad

export function animateRoute(update) {
  if (!document.startViewTransition || matchMedia(reduced).matches) {
    update()
    return
  }

  const root = document.documentElement
  root.classList.add('homeiq-route-transition')
  const transition = document.startViewTransition(update)
  let active = true
  function clean() {
    if (!active) return
    active = false
    root.classList.remove('homeiq-route-transition')
  }

  transition.ready.catch(clean)
  transition.finished.then(clean, clean)
  return () => {
    transition.skipTransition()
    clean()
  }
}

function loadPageMotion() {
  scrollLoad ??= import('./scroll-motion').then((runtime) => {
    scrollRuntime = runtime
    return runtime
  }).catch((error) => {
    scrollLoad = undefined
    throw error
  })
  return scrollLoad
}

export function animate(target, vars) {
  return gsap.to(target, {
    duration: 0.3,
    ease: 'power2.out',
    overwrite: 'auto',
    ...vars,
    ...(matchMedia(reduced).matches ? { duration: 0 } : {}),
  })
}

export function refreshReveals() {
  scrollRuntime?.refreshReveals()
}

export function usePageMotion(scope, page, restoringPosition, preRendered) {
  useLayoutEffect(() => {
    const target = scope.current
    if (!preRendered && scrollRuntime) {
      return scrollRuntime.setupPageMotion(target, page, restoringPosition, false)
    }
    let active = true
    let dispose
    let idleJob
    function start() {
      loadPageMotion().then((runtime) => {
        if (active) dispose = runtime.setupPageMotion(target, page, restoringPosition, preRendered)
      }).catch(() => {
        // The page remains fully visible and usable if the animation chunk cannot load.
      })
    }
    function queue() {
      if ('requestIdleCallback' in window) idleJob = window.requestIdleCallback(start)
      else start()
    }
    if (!preRendered) start()
    else if (document.readyState === 'complete') queue()
    else window.addEventListener('load', queue, { once: true })

    return () => {
      active = false
      window.removeEventListener('load', queue)
      if (idleJob !== undefined) window.cancelIdleCallback(idleJob)
      dispose?.()
    }
  }, [scope, page, restoringPosition, preRendered])
}

export { gsap, useGSAP }
