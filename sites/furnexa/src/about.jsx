import { useRef, useState } from 'react'
import { ArrowControls, Icon, Photo } from './ui'

const reasons = [
  ['chair', 'Shapes that feel at home', 'Balanced proportions make our pieces easy to place beside furniture you already love.'],
  ['support', 'Comfort you can settle into', 'Supportive shapes and soft finishes keep a seat comfortable through a long afternoon.'],
  ['award', 'Details finished by hand', 'We look closely at joinery, smooth the edges you touch, and choose finishes that can handle daily use.'],
  ['return', 'Materials chosen with care', 'We look for responsibly sourced wood and fabric that hold up to use and keep their character as they age.'],
]

const makers = [
  ['jane', 'Design', 'Working out proportions and materials'],
  ['mark', 'Prototyping', 'Turning a drawing into a working piece'],
  ['lily', 'Upholstery', 'Cutting fabric and sewing the seams'],
  ['ethan', 'Joinery', 'Checking the fit of each joint'],
  ['maya', 'Finishing', 'Sanding and finishing the wood'],
]

function AboutHero() {
  return <section className="about-hero">
    <Photo className="about-hero-background" file="about-banner.jpg" sizes="100vw" eager fetchPriority="high" />
    <h1 className="sr-only">The DCRAFTS Studio</h1>
    <div className="about-hero-ticker" aria-hidden="true">
      <div>{Array.from({ length: 8 }, (_, index) => <span key={index}>The DCRAFTS Studio <i>–</i></span>)}</div>
    </div>
    <figure className="about-hero-figure">
      <div className="about-hero-arch"><Photo file="about-chair.png" alt="Sculptural wooden chair" eager /></div>
      <figcaption><span>Made for home<br /> and the workday</span><span>• &nbsp;Est. 2019</span></figcaption>
    </figure>
  </section>
}

function Philosophy() {
  return <section className="page-width about-philosophy" aria-label="The studio story">
    <div className="about-lead" data-page-reveal>
      <p>We started DCRAFTS in a small workshop in 2019, making furniture by hand to fill one order at a time. Those early commissions taught us to pay attention to details people notice once a piece comes home. Today our furniture goes into homes and workspaces well beyond that first workshop.</p>
      <p>We still choose materials with their future in mind. We draw pieces around the rooms people actually use, then refine how the furniture feels until it lives up to the way it looks.</p>
    </div>
    <div className="about-quality"><Photo file="about-quality.jpg" alt="Oak desks and upholstered seating in a sunlit showroom" /></div>
    <div className="about-mission-row">
      <Photo className="about-star" file="about-star.svg" />
      <div className="about-mission" data-page-reveal>
        <Photo file="about-shape.png" />
        <h2 className="sub-title">How We Design</h2>
        <p>We start with how someone will use a piece. That helps us decide where an arm should rest, how an edge should feel in the hand, and which material makes sense for each part.</p>
        <p>A chair that looks inviting across the room should still feel good an hour into a conversation. We look for that same balance in furniture for the dining table, the office, and the rest of the home.</p>
      </div>
    </div>
  </section>
}

function AboutValues() {
  return <>
    <section className="about-nature">
      <div className="page-width" data-page-reveal>
        <h2 className="section-title">What the Material Brings</h2>
        <p>Every board has its own grain. We choose wood for its strength and the way that grain runs, then shape and finish it so the pattern stays visible. The natural differences are part of each finished piece.</p>
      </div>
      <div className="about-forest"><Photo file="about-forest.jpg" alt="Forested hills seen from above" /></div>
    </section>
    <section className="about-why">
      <div className="page-width about-why-inner">
        <div className="about-why-copy" data-page-reveal>
          <h2 className="section-title">What We Look For in Every Piece</h2>
          <ul>{reasons.map(([icon, title, description]) => <li key={title}>
            <span className="contact-icon"><Icon name={icon} /></span>
            <div><h3>{title}</h3><p>{description}</p></div>
          </li>)}</ul>
        </div>
        <Photo file="about-why.jpg" alt="Modern dining room with an oak table and upholstered chairs" />
      </div>
    </section>
    <section className="page-width about-statement" data-page-reveal>
      <h2>Furniture for rooms that do more than one thing</h2>
      <div>
        <p>A living room can be quiet enough to read in by afternoon and full of friends that evening. We design for both, with forms and finishes that work alongside the pieces you already have.</p>
        <p>We think about where the years will show first. A chair arm and a desk edge get touched every day, so we give those details as much care as the rest of the piece.</p>
      </div>
    </section>
  </>
}

function AboutImpact() {
  const [playing, setPlaying] = useState(false)
  return <section className="page-width about-impact">
    <header data-page-reveal><h2 className="section-title">From Design to Finish</h2><p>See the choices behind the furniture.</p></header>
    <div className="about-impact-grid">
      <article className="impact-precision" data-page-reveal>
        <Photo className="impact-texture" file="about-precision.jpg" />
        <Photo className="impact-chair" file="about-impact-chair.png" alt="Wooden chair" />
        <div><h3>Designed Around Comfort</h3><p>We test and refine how each seat supports you.</p></div>
      </article>
      <article className="impact-homes" data-page-reveal>
        <Photo file="about-comfort.jpg" alt="Cream lounge chair with a walnut frame" />
        <div><strong>16k<sup>+</sup></strong><p>Homes with DCRAFTS Furniture</p></div>
      </article>
      <article className="impact-award" data-page-reveal>
        <Photo file="about-award.jpg" />
        <div><Icon name="award" size={48} /><h3>Recognition for Our Design</h3><p>Our work in sustainable design has earned recognition.</p></div>
      </article>
      <div className="impact-process" data-page-reveal>
        {playing
          ? <iframe title="Watch the workshop process" src="https://www.youtube.com/embed/6aioEoCdBJw?rel=0&playsinline=1&autoplay=1" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowFullScreen />
          : <button type="button" onClick={() => setPlaying(true)} aria-label="Watch the workshop process">
            <Photo file="about-process.jpg" /><span><Icon name="play" size={27} /><strong>Watch the workshop process</strong></span>
          </button>}
      </div>
    </div>
  </section>
}

function MakerRail() {
  const rail = useRef(null)
  function move(direction) {
    const track = rail.current
    const step = track.children[1].offsetLeft - track.children[0].offsetLeft
    const end = track.scrollWidth - track.clientWidth
    let left = track.scrollLeft + direction * step
    if (direction > 0 && track.scrollLeft >= end - 2) left = 0
    if (direction < 0 && track.scrollLeft <= 2) left = end
    track.scrollTo({ left, behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth' })
  }
  return <section className="about-makers" aria-labelledby="about-makers-title">
    <h2 className="section-title page-width" id="about-makers-title" data-page-reveal>Meet the Workshop Disciplines</h2>
    <div className="maker-rail" ref={rail} data-page-reveal>
      {makers.map(([key, name, role]) => <figure key={key}>
        <div><Photo file={`${key}.jpg`} alt="" /></div>
        <figcaption><h3>{name}</h3><p>{role}</p></figcaption>
      </figure>)}
    </div>
    <ArrowControls label="Workshop disciplines" move={move} />
  </section>
}

export function AboutPage() {
  return <><AboutHero /><Philosophy /><AboutValues /><AboutImpact /><MakerRail /></>
}
