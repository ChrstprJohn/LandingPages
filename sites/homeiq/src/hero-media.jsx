import { useEffect, useRef, useState } from 'react'
import { mobileAvif } from './photos'

export const heroPosters = '/media/stock/hero-poster-640.webp 640w, /media/stock/hero-poster-1000.webp 1000w, /media/stock/hero-poster-1280.webp 1280w'

export function HeroMedia({ src, mobile }) {
  const host = useRef(null)
  const player = useRef(null)
  const [enabled, setEnabled] = useState(false)
  const [playing, setPlaying] = useState(false)

  useEffect(() => {
    const desktop = matchMedia('(min-width: 768px) and (prefers-reduced-motion: no-preference)')
    const connection = navigator.connection
    let visible = false
    let idleJob
    let timer
    function cancelStart() {
      if (idleJob !== undefined) window.cancelIdleCallback(idleJob)
      clearTimeout(timer)
    }
    function update() {
      const allowed = desktop.matches && !connection?.saveData &&
        !['slow-2g', '2g', '3g'].includes(connection?.effectiveType)
      cancelStart()
      if (!allowed) {
        setEnabled(false)
        setPlaying(false)
        return
      }
      if (!visible || document.hidden) {
        player.current?.pause()
        return
      }
      if (player.current) {
        player.current.play().catch(() => {})
        return
      }
      if (document.readyState !== 'complete') return
      if ('requestIdleCallback' in window) idleJob = window.requestIdleCallback(() => setEnabled(true))
      else timer = setTimeout(() => setEnabled(true), 200)
    }
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting
      update()
    })
    observer.observe(host.current)
    desktop.addEventListener('change', update)
    connection?.addEventListener('change', update)
    document.addEventListener('visibilitychange', update)
    window.addEventListener('load', update, { once: true })
    return () => {
      cancelStart()
      observer.disconnect()
      desktop.removeEventListener('change', update)
      connection?.removeEventListener('change', update)
      document.removeEventListener('visibilitychange', update)
      window.removeEventListener('load', update)
    }
  }, [])

  return <div className="homeiq-hero-media" ref={host}>
    <picture>
      <source media="(min-width: 768px)" srcSet={heroPosters} sizes="100vw" />
      <source type="image/avif" srcSet={mobileAvif(mobile.srcSet)} sizes="100vw" />
      <img src={mobile.src} srcSet={mobile.srcSet} sizes="100vw" width="1700" height="1275"
        fetchPriority="high" alt="Home exterior" />
    </picture>
    {enabled && <video ref={player} width="1280" height="720" muted playsInline loop autoPlay
      preload="none" aria-hidden="true" style={{ opacity: playing ? 1 : 0 }}
      onPlaying={() => setPlaying(true)} onError={() => setPlaying(false)}>
      <source src={src.replace(/\.mp4$/, '.webm')} type="video/webm" />
      <source src={src} type="video/mp4" />
    </video>}
  </div>
}
