import { useEffect, useRef, useState } from 'react'

let observer
const pending = new Map()

export function mobileAvif(srcSet) {
  return srcSet.split(',').filter((candidate) => Number(candidate.trim().split(' ')[1].slice(0, -1)) <= 640)
    .map((candidate) => candidate.trim().replace('.webp ', '.avif ')).join(', ')
}

export function ResponsivePhoto({ src, ...props }) {
  return <picture style={{ display: 'contents' }}>
    <source media="(width < 768px)" type="image/avif" srcSet={mobileAvif(props.srcSet)} sizes={props.sizes} />
    <img {...props} src={src} />
  </picture>
}

export function DeferredPhoto({ src, srcSet, sizes, alt, ...props }) {
  const ref = useRef(null)
  const [ready, setReady] = useState(false)

  useEffect(() => {
    if (!('IntersectionObserver' in window)) {
      setReady(true)
      return
    }
    observer ??= new IntersectionObserver((entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue
        pending.get(entry.target)?.()
        pending.delete(entry.target)
        observer.unobserve(entry.target)
      }
    }, { rootMargin: '180px 0px' })
    const image = ref.current
    pending.set(image, () => setReady(true))
    observer.observe(image)
    return () => {
      pending.delete(image)
      observer.unobserve(image)
    }
  }, [])

  return <>
    {ready ? <ResponsivePhoto {...props} src={src} srcSet={srcSet} sizes={sizes} alt={alt} /> :
      <span ref={ref} className={props.className} style={props.style} data-homeiq-deferred="" aria-hidden="true" />}
    <noscript><img {...props} src={src} srcSet={srcSet} sizes={sizes} alt={alt} /></noscript>
  </>
}
