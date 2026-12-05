import { createElement, useEffect, useLayoutEffect, useRef, useState } from 'react'
import { Carousel, ContactForm, MapPanel, MissionPanel, Navigation, Question, Questions, vision } from './controls'
import { animate, gsap, refreshReveals, useGSAP, usePageMotion } from './motion'
import { HeroMedia } from './hero-media'
import { DeferredPhoto, ResponsivePhoto } from './photos'

const propsByAttribute = {
  class: 'className', tabindex: 'tabIndex', for: 'htmlFor', srcset: 'srcSet',
  fetchpriority: 'fetchPriority', crossorigin: 'crossOrigin', autoplay: 'autoPlay',
  playsinline: 'playsInline', autocomplete: 'autoComplete', readonly: 'readOnly',
  maxlength: 'maxLength', minlength: 'minLength', allowfullscreen: 'allowFullScreen',
  datetime: 'dateTime',
  viewbox: 'viewBox', preserveaspectratio: 'preserveAspectRatio', 'xlink:href': 'xlinkHref',
  'stroke-width': 'strokeWidth', 'stroke-linecap': 'strokeLinecap', 'stroke-linejoin': 'strokeLinejoin',
  'fill-rule': 'fillRule', 'clip-rule': 'clipRule', 'clip-path': 'clipPath',
}
const booleanAttributes = new Set(['autoPlay', 'muted', 'loop', 'playsInline', 'disabled', 'required', 'readOnly', 'allowFullScreen', 'hidden', 'multiple'])
const internalAttributes = new Set(['as', 'borderradius', 'bottomleftradius', 'bottomrightradius', 'topleftradius', 'toprightradius'])
const propertyIcons = {
  'framer-1phrftr-container': 'bed',
  'framer-nhq5i6-container': 'bath',
  'framer-26d3bg-container': 'bath',
}
const camel = (name) => name.replace(/-([a-z])/g, (_, letter) => letter.toUpperCase())

function styleObject(css) {
  return Object.fromEntries((css?.match(/[^;:]+:(?:url\([^)]*\)|"[^"]*"|'[^']*'|[^;])+/g) || []).map((declaration) => {
    const colon = declaration.indexOf(':')
    const name = declaration.slice(0, colon).trim()
    return [name.startsWith('--') ? name : camel(name.replace(/^-ms-/, 'ms-')), declaration.slice(colon + 1).trim()]
  }))
}

function elementProps(attrs) {
  const props = {}
  for (const [attribute, value] of Object.entries(attrs)) {
    if (internalAttributes.has(attribute)) continue
    const name = propsByAttribute[attribute] ?? attribute
    if (name === 'style') props.style = styleObject(value)
    else if (booleanAttributes.has(name)) props[name] = true
    else if (name === 'value') {
      if (value !== null) props.defaultValue = value
    } else props[name] = value ?? ''
  }
  return props
}

function treeText(node) {
  return typeof node === 'string' ? node : (node[2] || []).map(treeText).join('')
}

function LoadMore({ props, children }) {
  const [busy, setBusy] = useState(false)
  const button = useRef(null)
  function load() {
    if (busy) return
    setBusy(true)
    animate(button.current, { opacity: 0.6, repeat: 1, yoyo: true, onComplete: () => setBusy(false) })
  }
  return <button {...props} ref={button} type="button" aria-busy={busy} onClick={load}>{children}</button>
}

function renderNode(node, key, context = {}) {
  if (typeof node === 'string') return node
  let [tag, attrs, children = []] = node
  if (tag === 'input' && attrs['aria-hidden'] === 'true') return null
  const props = elementProps(attrs)
  const name = attrs['data-framer-name']
  const classes = props.className ?? ''
  const render = (child, index, extra) => renderNode(child, index, { ...context, ...extra })

  if (tag === 'nav') return <Navigation key={key} props={props} renderNode={render}>{children}</Navigation>
  if (classes.includes('framer-OJ1Qb')) return <Questions key={key} tag={tag} props={props} renderNode={render}>{children}</Questions>
  if (name === 'Close' && context.toggle) return <Question key={key} props={props} renderNode={render} faq={context}>{children}</Question>
  if (classes === 'framer-6zke9v') return <MissionPanel key={key} props={props} renderNode={render}>{children}</MissionPanel>
  if (classes.includes('framer-slideshow-axis-x')) return <Carousel key={key} props={props} renderNode={render}>{children}</Carousel>
  if (children[0]?.[0] === 'iframe') return <MapPanel key={key} props={props} iframe={render(children[0], 0)} />
  if (tag === 'video' && context.heroPhoto) return <HeroMedia key={key} src={props.src} mobile={context.heroPhoto} />
  if (tag === 'img' && props.src?.startsWith('/media/stock/') && props.srcSet) {
    if (props.fetchPriority === 'high') return <ResponsivePhoto key={key} {...props} />
    return <DeferredPhoto key={key} {...props} />
  }
  const glyph = propertyIcons[classes]
  if (glyph && children[0]?.[1]?.style === 'display:contents' && !children[0][2]?.length) {
    return <div key={key} {...props}><span className={`homeiq-property-icon homeiq-property-icon--${glyph}`} aria-hidden="true" /></div>
  }

  if ('data-framer-root' in attrs) {
    tag = 'main'
    props.className = classes + ' homeiq-page'
  }
  if (name === 'FAQ Section') props.id = 'faq'
  if (tag === 'a' && treeText(node).trim().toLowerCase() === 'faq') {
    props.href = '/#faq'
    delete props['aria-current']
  }
  if (tag === 'a' && name === 'S' && props.href === '/agent/david-carter') {
    props.href = '/agent'
    delete props['aria-current']
  }
  if (tag === 'a' && props.href?.startsWith('/') && context.palette) {
    const destination = new URL(props.href, context.origin)
    destination.searchParams.set('theme', context.palette)
    props.href = destination.pathname + destination.search + destination.hash
  }
  if (tag === 'button' && context.button) Object.assign(props, context.button)

  if (context.mission) {
    const { isVision, setVision, headingId } = context.mission
    if (classes.includes('framer-5M3T8')) {
      const visionButton = treeText(node) === 'Vision'
      const selected = visionButton === isVision
      const color = selected
        ? 'var(--token-6321ab5c-f2cb-4fe5-a5cb-100e64816d57, #fff)'
        : 'var(--token-f0f45f63-c53e-43b9-be94-88db3c8997ba, #ef4e24)'
      return <button key={key} {...props} type="button" aria-pressed={selected} aria-controls={headingId}
        className={classes.replace(/framer-v-(1ybsqgx|1ia6pms)/, selected ? 'framer-v-1ia6pms' : 'framer-v-1ybsqgx')}
        style={{ ...props.style, border: 0, background: selected ? 'var(--token-f0f45f63-c53e-43b9-be94-88db3c8997ba, #ef4e24)' : 'var(--token-e4f0d161-a4fe-4f77-b27e-b3a7c5620254, #f7f7f7)' }}
        onClick={() => setVision(visionButton)}>
        <div className="framer-1s0ebx7">
          <p className="framer-text framer-styles-preset-a3duav" style={{ '--framer-text-color': color }}>{treeText(node)}</p>
        </div>
      </button>
    }
    if (classes === 'framer-rfdc3t') {
      const [title, list] = children
      if (!isVision) return <div key={key} {...props} role="tabpanel" id={headingId}>{render(title, 0)}{render(list, 1)}</div>
      const listProps = elementProps(list[1])
      const titleProps = elementProps(title[1])
      return <div key={key} {...props} role="tabpanel" id={headingId}>
        <div {...listProps} className="framer-1i6hc8o">
          <ol className="framer-text framer-styles-preset-1howydq" style={{ '--framer-text-color': 'var(--token-b49b8c83-e274-480b-971b-bd3219f16e44, #18181b)' }}>
            {vision.map((line) => <li key={line} className="framer-text"><p className="framer-text">{line}</p></li>)}
          </ol>
        </div>
        <div {...titleProps} className="framer-uro10g">
          <h3 className="framer-text framer-styles-preset-qfieho" style={{ '--framer-text-color': 'var(--extracted-a0htzi)' }}>Our Vision</h3>
        </div>
      </div>
    }
  }

  if (context.carousel) {
    if (tag === 'ul') {
      Object.assign(props, context.carousel.track)
      children = [...children, ...children, ...children]
    }
    if (tag === 'li') Object.assign(props, context.carousel.slide(key))
    if (tag === 'button' && props['aria-label']?.startsWith('Scroll to page ')) {
      const index = Number(props['aria-label'].at(-1)) - 1
      const dot = context.carousel.dot(index)
      Object.assign(props, dot.button)
      return <button key={key} {...props}>{children.map((child, i) => {
        const element = render(child, i)
        return <span key={i} style={{ ...element.props.style, ...dot.style }} />
      })}</button>
    }
  }

  const content = children.map((child, index) => render(child, index))
  if (tag === 'form') return <ContactForm key={key} props={props}>{content}</ContactForm>
  if (tag === 'button' && classes.includes('framer-acIA7')) return <LoadMore key={key} props={props}>{content}</LoadMore>
  return content.length ? createElement(tag, { ...props, key }, content) : createElement(tag, { ...props, key })
}

const palettes = { '': 'Original', pine: 'Pine', harbor: 'Harbor', sienna: 'Sienna' }

export function Page({ page, url, restore, layout, focus, preRendered, onPalette }) {
  const scope = useRef(null)
  const selected = url.searchParams.get('theme') ?? ''
  const palette = Object.hasOwn(palettes, selected) ? selected : ''
  const hash = url.hash
  const path = url.pathname.replace(/\/+$/, '') || '/'
  const isIndex = ['/listings', '/agent', '/blogs'].includes(path)
  const isDetail = /^\/(?:listings|agent|blogs)\//.test(path)

  useLayoutEffect(() => {
    for (const sheet of document.querySelectorAll('[data-homeiq-layout]')) {
      sheet.media = sheet.dataset.homeiqLayout === layout ? 'all' : 'not all'
    }
    const target = hash && document.getElementById(hash.slice(1))
    if (restore !== null) window.scrollTo({ top: restore, behavior: 'instant' })
    else if (target) target.scrollIntoView({ behavior: 'instant', block: 'start' })
    else window.scrollTo({ top: 0, behavior: 'instant' })

    if (focus) {
      const heading = [...(target || scope.current).querySelectorAll('h1, h2')]
        .find((node) => node.getClientRects().length)
      heading?.setAttribute('tabindex', '-1')
      heading?.focus({ preventScroll: true })
    }
    refreshReveals()
  }, [path, hash, restore, layout, focus])
  useLayoutEffect(() => {
    document.documentElement.dataset.homeiqPalette = palette
  }, [palette])
  usePageMotion(scope, page, restore !== null || Boolean(hash), preRendered)

  useGSAP((_, contextSafe) => {
    const hover = contextSafe((event) => {
      const hit = event.target.closest?.('a, button')
      if (!hit || hit.contains(event.relatedTarget)) return
      const entering = event.type === 'pointerover' || event.type === 'focusin'
      const icons = hit.querySelectorAll('[data-framer-name="Icon Wrapper"] > [data-framer-name="Icon"]')
      if (icons.length === 2) {
        const before = [...icons].map((icon) => icon.getBoundingClientRect().left)
        hit.classList.toggle('hover', entering)
        icons.forEach((icon, index) => {
          gsap.set(icon, { x: 0 })
          const delta = before[index] - icon.getBoundingClientRect().left
          const direction = hit.classList.contains('framer-v-kjg10a') ? -1 : 1
          gsap.set(icon, { x: delta + (index === 1 && entering ? direction * 32 : 0) })
          animate(icon, { x: 0 })
        })
        return
      }
      const underline = hit.querySelector('[data-framer-name="underline"]')
      if (underline) {
        animate(underline, { scaleX: entering ? 1 : 0, transformOrigin: 'left center' })
        return
      }
      if (/^\/(?:listings|agent|blogs)\//.test(hit.getAttribute('href') || '') && hit.querySelector('img')) {
        const image = hit.querySelector('[data-framer-background-image-wrapper] img')
        if (image) animate(image, { scale: entering ? 1.04 : 1, duration: 0.4 })
      }
    })
    const element = scope.current
    const events = ['pointerover', 'pointerout', 'focusin', 'focusout']
    for (const name of events) element.addEventListener(name, hover)
    return () => events.forEach((name) => element.removeEventListener(name, hover))
  }, { scope })

  return <div className="contents" ref={scope} data-homeiq-page={isIndex ? 'index' : isDetail ? 'detail' : path.slice(1)}>
    {page.nodes.map((node, index) => renderNode(node, index, {
      palette, origin: url.origin, heroPhoto: page.heroPhoto,
    }))}
    <label className="homeiq-theme-picker">
      <span>Theme</span>
      <select value={palette} onChange={(event) => onPalette?.(event.target.value)}>
        {Object.entries(palettes).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
      </select>
    </label>
  </div>
}
