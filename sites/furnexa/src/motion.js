import { useEffect } from 'react'

let runtime
let pending

export function loadMotion() {
  pending ??= import('./gsap-runtime').then((module) => {
    runtime = module
    return module
  }, (error) => {
    pending = undefined
    throw error
  })
  return pending
}

export function refreshMotion() {
  runtime?.ScrollTrigger.refresh()
}

export function isConstrainedConnection() {
  const connection = navigator.connection
  return connection?.saveData || ['slow-2g', '2g', '3g'].includes(connection?.effectiveType)
}

export function useMotion(setup, { scope, observe, rootMargin = '0px', dependencies = [], enabled = true }) {
  useEffect(() => {
    if (!enabled || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    if (isConstrainedConnection()) return
    let canceled = false
    let context
    let observer
    const element = scope.current

    function start() {
      observer?.disconnect()
      const attach = ({ gsap }) => {
        if (!canceled) context = gsap.context(() => setup(gsap), element)
      }
      if (runtime) attach(runtime)
      else loadMotion().then(attach, () => {})
    }

    if (observe) {
      const targets = observe === true ? [element] : element.querySelectorAll(observe)
      if (!targets.length) return
      observer = new IntersectionObserver((entries) => {
        if (entries.some((entry) => entry.intersectionRatio >= 0.01)) start()
      }, { rootMargin, threshold: 0.01 })
      for (const target of targets) observer.observe(target)
    } else {
      start()
    }

    return () => {
      canceled = true
      observer?.disconnect()
      context?.revert()
    }
  }, dependencies)
}

// The reference motion decelerates with two exponential rates after its initial acceleration.
export function dampedEase(duration, slow, fast) {
  const travel = (seconds) => 1 - (fast * Math.exp(-slow * seconds) - slow * Math.exp(-fast * seconds)) / (fast - slow)
  const settled = travel(duration)
  return (progress) => travel(duration * progress) / settled
}
