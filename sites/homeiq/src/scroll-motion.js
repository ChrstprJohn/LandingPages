import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { CustomEase } from 'gsap/CustomEase'

gsap.registerPlugin(ScrollTrigger, CustomEase)

const reduced = '(prefers-reduced-motion: reduce)'
const statValues = {
  'Properties under management': 550,
  'Average investment growth': 12,
  'Total portfolio value': 20,
  'Trusted investors': 150,
}

function entranceEase(transition) {
  if (Array.isArray(transition.ease)) {
    return CustomEase.create('', transition.ease.join(','))
  }
  if (transition.type !== 'spring') return 'power2.out'

  const { damping, stiffness, mass } = transition
  const decay = damping / (2 * mass)
  const frequency = Math.sqrt(Math.abs(decay ** 2 - stiffness / mass))
  const duration = decay ** 2 > stiffness / mass
    ? 4.6 / (decay - frequency)
    : 4.6 / decay
  return (progress) => {
    if (progress === 1) return 1
    const t = progress * duration
    const envelope = Math.exp(-decay * t)
    if (!frequency) return 1 - envelope * (1 + decay * t)
    if (decay ** 2 > stiffness / mass) {
      return 1 - envelope * (Math.cosh(frequency * t) + decay / frequency * Math.sinh(frequency * t))
    }
    return 1 - envelope * (Math.cos(frequency * t) + decay / frequency * Math.sin(frequency * t))
  }
}

function scrollStart(transform) {
  return {
    opacity: 0,
    x: Number(transform.match(/translateX\((-?[0-9.]+)px\)/)?.[1] ?? 0),
    y: Number(transform.match(/translateY\((-?[0-9.]+)px\)/)?.[1] ?? 0),
    scale: Number(transform.match(/scale\(([0-9.]+)\)/)?.[1] ?? 1),
  }
}

const revealEase = entranceEase({ type: 'spring', damping: 80, stiffness: 300, mass: 1 })
export function setupPageMotion(scope, page, restoringPosition, preRendered) {
  const animations = gsap.context(() => {
    const media = gsap.matchMedia()
    for (const counter of scope.querySelectorAll('[data-framer-name="Number Counter"]')) {
      const card = counter.closest('.framer-br8s9')
      const label = card?.querySelector('[data-framer-name="Title"]')?.textContent.trim()
      const finish = statValues[label]
      const [reserve, visible] = counter.querySelectorAll('p')
      if (!finish || !reserve || !visible) continue
      const suffix = visible.textContent.replace(/^\d+/, '')
      reserve.textContent = finish + suffix
      if (matchMedia(reduced).matches) {
        visible.textContent = finish + suffix
        continue
      }
      const counterValue = { number: 0 }
      gsap.to(counterValue, {
        number: finish, duration: 0.9, ease: 'power2.out',
        scrollTrigger: { trigger: counter, start: 'clamp(top 88%)', once: true },
        onUpdate: () => { visible.textContent = Math.round(counterValue.number) + suffix },
      })
    }
    const breakpoints = page.breakpoints.slice(0, 3)
    for (const { hash, mediaQuery } of breakpoints) {
      media.add(`${mediaQuery} and (prefers-reduced-motion: no-preference)`, () => {
        for (const node of scope.querySelectorAll('[data-framer-appear-id]')) {
          if (!node.getClientRects().length) continue
          const variants = page.entrances[node.dataset.framerAppearId]
          const entrance = variants?.[hash] || variants?.default
          if (!entrance) continue
          const { transition, ...final } = entrance.animate
          if (restoringPosition || preRendered) continue
          gsap.fromTo(node, entrance.initial, {
            ...final,
            ease: entranceEase(transition),
            duration: transition.duration ?? (transition.damping > 40 ? 1.16 : 0.8),
            delay: transition.delay ?? 0,
          })
        }
        for (const node of scope.querySelectorAll('[data-scroll-reveal]')) {
          if (!node.getClientRects().length) continue
          const { top, bottom } = node.getBoundingClientRect()
          const inView = top < innerHeight && bottom > 0
          if ((restoringPosition && inView) || (preRendered && top < innerHeight)) continue
          if (inView && node.closest('[data-homeiq-page="index"] [data-framer-name="Hero Section"]')) continue
          const start = scrollStart(node.dataset.scrollReveal)
          gsap.from(node, {
            ...start,
            duration: start.scale === 1 ? 1.18 : 0.75,
            ease: start.scale === 1 ? revealEase : 'power2.out',
            ...(inView ? {} : { scrollTrigger: { trigger: node, start: 'clamp(top 94%)', once: true } }),
          })
        }
      })
    }
    let active = true
    document.fonts.ready.then(() => { if (active) ScrollTrigger.refresh() })
    return () => { active = false; media.revert() }
  }, scope)
  return () => animations.revert()
}

export const refreshReveals = () => ScrollTrigger.refresh()
