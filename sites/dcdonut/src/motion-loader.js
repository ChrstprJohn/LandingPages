import { useEffect } from 'react'

let runtime

export function useLandingMotion(page, isHome) {
  useEffect(() => {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return
    let cancelled = false
    let cleanup

    import('./motion.js').then(module => {
      if (cancelled) return
      runtime = module
      cleanup = module.mountLandingMotion(page.current, isHome)
    }).catch(error => console.error('Unable to load storefront animations', error))

    return () => {
      cancelled = true
      cleanup?.()
    }
  }, [page, isHome])
}

export function refreshMotion(safe) {
  runtime?.refreshLandingMotion(safe)
}
