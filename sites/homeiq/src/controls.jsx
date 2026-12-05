import { cloneElement, useEffect, useId, useRef, useState } from 'react'
import { animate, gsap, refreshReveals, useGSAP } from './motion'

const answers = [
  'Set a spending range, choose a few neighborhoods, and decide what you need from the home. Take those priorities into your first search. A conversation with a lender or broker can help you confirm what you can afford before you make a shortlist.',
  'A lender may ask for identification, proof of income, bank statements, and records of existing debts. Ask for its current checklist and keep any pre-approval details handy when you start viewing homes.',
  'The amount depends on the purchase price, the lender, and the loan you qualify for. Ask a lender or broker what applies to your situation and set money aside for purchase costs as well as the deposit.',
  'Share the range you’re comfortable spending and the areas you’d consider. We can help you compare locations, floor plans, and ongoing costs within that range.',
  'Allow several weeks from an accepted offer to completion. The timing varies with finance, inspections, contracts, and the settlement terms you agree to.',
]

export const vision = [
  'Make it easier to compare homes across different markets.',
  'Connect buyers and sellers with advice suited to the area they’re considering.',
  'Make energy use and maintenance easier to understand before you buy.',
  'Set clear expectations through every part of the property search.',
  'Improve how people compare options and decide which homes to see in person.',
]

function textOf(node) {
  if (typeof node === 'string') return node
  return (node[2] ?? []).map(textOf).join('')
}

export function Navigation({ props, children, renderNode }) {
  const [open, setOpen] = useState(false)
  const scope = useRef(null)
  const toggle = useRef(null)
  const panel = useRef(null)
  const panelId = useId()
  const mobile = props['data-framer-name'] === 'S closed'
  useGSAP(() => {
    if (!mobile) return
    const lines = toggle.current.querySelectorAll('[data-framer-name$="line"]')
    if (open) {
      animate(panel.current, { opacity: 1, y: 0, scale: 1 })
      animate(lines[0], { y: 3, rotation: 45 })
      animate(lines[1], { y: -3, rotation: -45 })
    } else {
      gsap.set(panel.current, { opacity: 0, y: -7, scale: 0.97, transformOrigin: 'top right' })
      animate(lines, { y: 0, rotation: 0 })
    }
  }, { scope, dependencies: [open, mobile] })

  useEffect(() => {
    if (!open) return
    function dismiss(event) {
      if (!scope.current.contains(event.target)) setOpen(false)
    }
    function escape(event) {
      if (event.key === 'Escape') {
        setOpen(false)
        toggle.current.focus()
      }
    }
    document.addEventListener('pointerdown', dismiss)
    document.addEventListener('keydown', escape)
    return () => {
      document.removeEventListener('pointerdown', dismiss)
      document.removeEventListener('keydown', escape)
    }
  }, [open])

  return <nav {...props} ref={scope}>
    {children.map((node, index) => {
      const element = renderNode(node, index)
      if (!mobile || !Array.isArray(node)) return element
      if (node[1]['data-framer-name'] === 'menu') {
        const { tabIndex, ...buttonProps } = element.props
        return <button {...buttonProps} key={index} ref={toggle} type="button"
          className={`${buttonProps.className} homeiq-menu-button`}
          aria-label={open ? 'Close menu' : 'Open menu'} aria-expanded={open} aria-controls={panelId}
          onClick={() => setOpen(!open)} />
      }
      if (node[1].class === 'framer-1lce8fw') {
        return cloneElement(element, {
          ref: panel, id: panelId, hidden: !open,
          className: 'framer-1lce8fw homeiq-menu-panel overflow-y-auto',
          onClick: (event) => { if (event.target.closest('a')) setOpen(false) },
        })
      }
      return element
    })}
  </nav>
}

export function MissionPanel({ props, children, renderNode }) {
  const scope = useRef(null)
  const [isVision, setVision] = useState(false)
  const headingId = useId()
  useGSAP(() => {
    const copy = scope.current.querySelector('[role="tabpanel"]')
    const portrait = scope.current.querySelector('.framer-1gve3l2')
    if (!copy) return
    gsap.set(copy, { opacity: 0.55, y: 8 })
    animate(copy, { opacity: 1, y: 0 })
    if (portrait) animate(portrait, { x: isVision ? -12 : 0, duration: 0.5 })
  }, { scope, dependencies: [isVision] })
  return <div {...props} ref={scope}>
    {children.map((node, index) => renderNode(node, index, {
      mission: { isVision, setVision, headingId },
    }))}
  </div>
}

export function Questions({ tag: Tag, props, children, renderNode }) {
  const [current, setCurrent] = useState(-1)
  return <Tag {...props}>
    {children.map((node, index) => renderNode(node, index, {
      question: index, expanded: current === index,
      toggle: () => setCurrent(current === index ? -1 : index),
    }))}
  </Tag>
}

export function Question({ props, children, renderNode, faq }) {
  const answerId = useId()
  const answer = useRef(null)
  const { expanded, question, toggle } = faq
  useGSAP(() => {
    animate(answer.current, {
      height: expanded ? 'auto' : 0,
      autoAlpha: expanded ? 1 : 0,
      onComplete: () => refreshReveals(),
    })
    const line = answer.current.previousElementSibling.querySelector('[data-framer-name="Line 2"]')
    if (line) animate(line, { opacity: expanded ? 0 : 1, rotation: expanded ? 90 : 0 })
  }, { dependencies: [expanded] })

  const childrenWithLabel = children.map((node, index) => renderNode(node, index, {
    button: { 'aria-expanded': expanded, 'aria-controls': answerId, 'aria-label': textOf(node), type: 'button' },
  }))
  return <div {...props} tabIndex={undefined} data-framer-name={expanded ? 'Open' : 'Close'}
    style={{ ...props.style, gap: 0 }} onClick={toggle}>
    {childrenWithLabel}
    <div className="homeiq-faq-answer" id={answerId} ref={answer} aria-hidden={!expanded} style={{ height: 0, visibility: 'hidden' }}>
      <div className="framer-1b5bksb" data-framer-name="Answer" style={{ opacity: 0.8 }}>
        <p className="framer-text framer-styles-preset-1howydq">{answers[question]}</p>
      </div>
    </div>
  </div>
}

export function ContactForm({ props, children }) {
  const [draft, setDraft] = useState('')
  function submit(event) {
    event.preventDefault()
    const data = new FormData(event.currentTarget)
    const subject = encodeURIComponent('HomeIQ enquiry from ' + data.get('Name'))
    const body = encodeURIComponent(data.get('Message') + '\n\nReply to ' + data.get('Email'))
    setDraft(`mailto:hi@homeiq.com?subject=${subject}&body=${body}`)
  }
  return <form {...props} onSubmit={submit}>
    {children}
    {draft && <p role="status" className="text-sm leading-normal">
      <a className="underline" href={draft}>Open your email draft</a> to send your message.
    </p>}
  </form>
}

export function MapPanel({ props, iframe }) {
  const [showMap, setShowMap] = useState(false)
  const mapUrl = new URL(iframe.props.src)
  mapUrl.searchParams.delete('output')
  return <div {...props} className={`${props.className || ''} homeiq-map`}>
    {showMap ? iframe : <button className="homeiq-map-load" type="button" onClick={() => setShowMap(true)}>Load map</button>}
    <a className="rounded-full bg-white px-3 py-1 text-xs" href={mapUrl} target="_blank" rel="noreferrer">Open in Maps</a>
  </div>
}

export function Carousel({ props, children, renderNode }) {
  const scope = useRef(null)
  const [active, setActive] = useState(3)
  const start = useRef(null)
  const current = useRef(active)

  function slide(target) {
    if (target < 1 || target > 7) return
    setActive(target)
  }
  useGSAP(() => {
    const track = scope.current.querySelector('ul')
    if (!track) return
    const items = [...track.querySelectorAll('[data-homeiq-slide] > div')]
    function position(index, immediate = false) {
      const vars = { x: -items[index].offsetLeft, duration: 0.5 }
      const tween = immediate ? gsap.set : animate
      tween(track, vars)
      for (const [i, card] of items.entries()) {
        tween(card, {
          opacity: i === index ? 1 : 0.5,
          scale: i === index ? 1 : 0.85,
          rotationY: i === index ? 0 : i < index ? -5 : 5,
          transformOrigin: i < index ? '100% 50%' : '0% 50%',
        })
      }
    }
    const resize = new ResizeObserver(() => position(current.current, true))
    resize.observe(track)
    position(current.current, true)
    return () => resize.disconnect()
  }, { scope })

  useGSAP(() => {
    if (active === current.current) return
    const track = scope.current.querySelector('ul')
    const items = [...track.querySelectorAll('[data-homeiq-slide] > div')]
    current.current = active
    animate(track, {
      x: -items[active].offsetLeft, duration: 0.5,
      onComplete: () => {
        if (active > 2 && active < 6) return
        const center = 3 + active % 3
        current.current = center
        gsap.set(track, { x: -items[center].offsetLeft })
        setActive(center)
      },
    })
    for (const [i, card] of items.entries()) {
      animate(card, {
        opacity: i === active ? 1 : 0.5, scale: i === active ? 1 : 0.85,
        rotationY: i === active ? 0 : i < active ? -5 : 5,
        transformOrigin: i < active ? '100% 50%' : '0% 50%',
      })
    }
  }, { scope, dependencies: [active] })

  const controls = {
    slide: (index) => ({ 'data-homeiq-slide': index }),
    track: { className: 'homeiq-carousel-track' },
    dot(index) {
      return {
        button: { disabled: false, 'aria-pressed': index === active % 3, onClick: () => slide(index + 3) },
        style: { opacity: index === active % 3 ? 1 : 0.5 },
      }
    },
  }

  const showDots = (visible) => {
    const dots = scope.current.querySelector('[aria-label="Scroll to page 1"]').parentElement
    animate(dots, { opacity: visible ? 1 : 0, duration: 0.2 })
  }
  return <section {...props} ref={scope} aria-label="Testimonials"
    onPointerEnter={() => showDots(true)} onPointerLeave={() => showDots(false)}
    onFocus={() => showDots(true)} onBlur={(event) => { if (!scope.current.contains(event.relatedTarget)) showDots(false) }}
    onKeyDown={(event) => {
    if (event.key === 'ArrowRight' || event.key === 'ArrowLeft') {
      event.preventDefault()
      slide(active + (event.key === 'ArrowRight' ? 1 : -1))
    }
  }} onPointerDown={(event) => {
    if (!event.target.closest('button')) {
      start.current = event.clientX
      event.currentTarget.setPointerCapture(event.pointerId)
    }
  }} onPointerUp={(event) => {
    if (start.current === null) return
    const delta = event.clientX - start.current
    start.current = null
    if (Math.abs(delta) > 45) {
      slide(active + (delta < 0 ? 1 : -1))
    }
  }} onPointerCancel={() => { start.current = null }}>
    {children.map((node, index) => renderNode(node, index, { carousel: controls }))}
  </section>
}
