import { useEffect } from 'react'

let runtime

export function useLandingMotion(page, isHome) {
  useEffect(() => {
    const preference = matchMedia('(prefers-reduced-motion: reduce)')
    let cancelled = false
    let cleanup

    function stopListening() {
      window.removeEventListener('scroll', start)
      window.removeEventListener('pointerdown', start)
      window.removeEventListener('keydown', start)
    }

    function start() {
      if (preference.matches) return
      stopListening()
      import('./motion.js').then(module => {
        runtime = module
        if (!cancelled) cleanup = module.mountLandingMotion(page.current, isHome)
      }).catch(error => console.error('Unable to load storefront animations', error))
    }

    window.addEventListener('scroll', start, { passive: true })
    window.addEventListener('pointerdown', start, { passive: true })
    window.addEventListener('keydown', start)
    if (window.scrollY) start()

    return () => {
      cancelled = true
      stopListening()
      cleanup?.()
    }
  }, [page, isHome])
}

export function refreshMotion(safe) {
  runtime?.refreshLandingMotion(safe)
}
