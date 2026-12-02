import { useEffect, useRef, useState } from 'react'
import { amount, articles, catalog, collectionsBySlug, colors, money, shopItems } from './catalog'
import { reviews } from './content'
import { Banner, BlogCard, ProductCard } from './home'
import { ArrowControls, Cta, Icon, Photo, Quantity } from './ui'
import { AboutPage } from './about'
import { refreshMotion, useMotion } from './motion'
import { productGallerySizes } from './photo-sources'

const pageReveals = '[data-page-reveal], .related-articles .blog-card, .product-disclosures, .detail-reviews'

function PageBanner({ title, text, image, children, variant }) {
  return <section className={`page-banner${image ? '' : ' page-banner-light'}${variant ? ` page-banner-${variant}` : ''}`}>
    {image && <Photo className="page-banner-image" file={image} sizes="100vw" eager fetchPriority="high" />}
    {children}
    <div className="page-banner-copy page-width"><h1>{title}</h1>{text && <p>{text}</p>}</div>
  </section>
}

function Swatches({ value, change }) {
  return <div className="swatches" role="group" aria-label="Color options">
    {colors.map(([label, color], index) => <button key={label} type="button" aria-label={`Select ${label} variant`} title={label}
      aria-pressed={value === index} className="swatch" style={{ '--swatch': color }} onClick={() => change(index)} />)}
  </div>
}

function variantImage(item, color) {
  if (item.slug === 'modern-armchair' && color > 0) return color === 1 ? 'armchair-sage.jpg' : 'armchair-pink.jpg'
  return item.file || `product-${item.image}.jpg`
}

function CatalogCard({ item }) {
  const [color, select] = useState(0)
  return <div className="catalog-card"><ProductCard item={{ ...item, file: variantImage(item, color) }} /><Swatches value={color} change={select} /></div>
}

const shopTypes = ['Armchairs', 'Bedroom Furniture Sets', 'Tables', 'Clipboards', 'Laptop Stands', 'Rocking Chairs', 'Rugs']
const shopCollections = [['Living', 'living'], ['Bedroom', 'bedroom'], ['Dining', 'dining'], ['Lamps', 'lamps'], ['Office', 'office']]
const shopInventory = [...shopItems, ...catalog.filter((item) => !shopItems.some((first) => first.slug === item.slug))]
const madeToOrder = new Set([
  'modern-armchair', 'king-size-bed', 'hanger', 'rugs', 'halo-sectional', 'luxe-sofa', 'solace-chair', 'wooden-bookcase',
  'aspen-table', 'cutting-boards', 'elm-sideboard', 'maris-stool', 'vento-bench', 'ivory-twist', 'luna-dome', 'terra-desk',
])

function ShopFilters({ types, selected, availability, collection, onType, onAvailability, reset }) {
  return <div className="shop-filters">
    <fieldset><legend>Furniture type</legend>{types.map((type) => <label key={type}><input type="checkbox" checked={selected.includes(type)} onChange={() => onType(type)} />{type}</label>)}</fieldset>
    <nav aria-label="Collections"><h2>Collections</h2>{shopCollections.map(([name, slug]) => <a key={slug} aria-current={collection === slug ? 'page' : undefined} href={`/shop/${slug}`}><span className="filter-check" aria-hidden="true" />{name}</a>)}</nav>
    <fieldset className="availability-filters"><legend>Availability</legend>{['In Stock', 'Make to Order'].map((option) => <button type="button" className="filter-chip" key={option} aria-pressed={availability.includes(option)} onClick={() => onAvailability(option)}>{option}</button>)}</fieldset>
    <button className="solid-button" type="button" onClick={reset}>Clear filters</button>
  </div>
}

function ShopTail() {
  const benefits = [
    ['truck', 'Free Delivery', 'Shipping is included with every order'],
    ['payment', 'Payment Options', 'See available methods at checkout'],
    ['return', 'Seven-Day Returns', 'Contact us within the return window'],
    ['support', 'Online Help', 'Reach our team when you need a hand'],
  ]
  return <>
    <section className="page-width shop-feature">
      <div className="shop-feature-copy" data-page-reveal>
        <h2 className="section-title">Furnish the Space You Have</h2>
        <p>Find pieces sized for the way you use your space, from compact apartments to shared workrooms.</p>
        <Cta to="/shop/office" plain>Explore the collections</Cta>
      </div>
      <Photo file="shop-dining.png" alt="Oak dining chairs around a round table" data-page-reveal />
    </section>
    <section className="shop-benefits" aria-label="Shopping benefits">
      <div className="page-width">
        {benefits.map(([icon, title, text]) => <article key={title} data-page-reveal><span><Icon name={icon} size={30} /></span><h3>{title}</h3><p>{text}</p></article>)}
      </div>
    </section>
  </>
}

function ShopPage({ collection }) {
  const [selected, select] = useState([])
  const [availability, setAvailability] = useState([])
  const [limit, setLimit] = useState(9)
  const items = collection ? collectionsBySlug[collection] : shopInventory
  const title = collection ? collection[0].toUpperCase() + collection.slice(1) : 'Shop'
  const types = collection ? [...new Set(items.map((item) => item.type))] : shopTypes
  const madeToOrderOnly = availability.includes('Make to Order') && !availability.includes('In Stock')
  const filtered = items.filter((item) => {
    const type = !collection && item.type === 'Armchairs' && item.slug !== 'modern-armchair' ? null : item.type
    return (!selected.length || selected.includes(type)) && (!madeToOrderOnly || madeToOrder.has(item.slug))
  })
  const visibleItems = selected.length || madeToOrderOnly ? filtered : filtered.slice(0, limit)

  useEffect(refreshMotion, [visibleItems.length])

  function toggle(value, setter) {
    setLimit(9)
    setter((current) => current.includes(value) ? current.filter((item) => item !== value) : [...current, value])
  }

  const filterProps = {
    types, selected, availability, collection,
    onType: (type) => toggle(type, select),
    onAvailability: (option) => toggle(option, setAvailability),
    reset: () => { select([]); setAvailability([]); setLimit(9) },
  }

  return <>
    <PageBanner variant="shop" title={title} text="Comfortable pieces for the rooms you use most" image="shop-banner.png">
      <div className="page-width shop-banner-scene">
        <div className="shop-banner-art">
          <span className="shop-banner-orbit shop-banner-orbit-upper" aria-hidden="true" /><span className="shop-banner-orbit shop-banner-orbit-lower" aria-hidden="true" />
          <Photo className="shop-banner-object shop-banner-chair" file="shop-chair.png" sizes="(max-width: 809px) 178px, 385px" eager />
          <Photo className="shop-banner-object shop-banner-cabinet" file="shop-cabinet.png" sizes="(max-width: 809px) 89px, 192px" eager />
        </div>
      </div>
    </PageBanner>
    <section className="page-width shop-layout" aria-label={`${title} products`}>
      <aside className="shop-sidebar" aria-label="Shop filters" data-page-reveal><ShopFilters {...filterProps} /></aside>
      <aside className="shop-filter-mobile" aria-label="Shop filters">
        <button type="button" popoverTarget="shop-filter-popover" className="shop-filter-toggle">Filter <Icon name="filter" size={16} /></button>
        <div id="shop-filter-popover" className="shop-filter-popover" popover="auto"><ShopFilters {...filterProps} /></div>
      </aside>
      <div className="shop-results" data-page-reveal>
        {visibleItems.length ? <div className="product-grid">{visibleItems.map((item) => <CatalogCard item={item} key={item.slug} />)}</div>
          : <p className="no-items" role="status">No pieces match these filters.</p>}
        {filtered.length > visibleItems.length && <button className="solid-button shop-load-more" type="button" onClick={() => setLimit((current) => current + 9)}>Show more pieces</button>}
      </div>
    </section>
    <ShopTail />
  </>
}

function ProductPage({ item, addToCart }) {
  const [color, select] = useState(0)
  const [quantity, setQuantity] = useState(1)
  const [review, setReview] = useState(0)
  const person = reviews[review]
  const file = variantImage(item, color)
  const description = item.slug === 'modern-armchair'
    ? 'Settle into a deep, softly upholstered seat with room to read or linger over a conversation.'
    : `The ${item.name} brings a simple shape and an understated finish to the ${item.collection === 'lamps' ? 'room' : item.collection === 'living' ? 'living room' : item.collection}.`
  const related = [...collectionsBySlug[item.collection], ...shopItems].filter((product, index, all) => product.slug !== item.slug && all.findIndex((entry) => entry.slug === product.slug) === index).slice(0, 3)

  return <div className="page-width product-detail">
    <nav className="breadcrumbs" aria-label="Breadcrumb"><a href="/">Home</a><span>/</span><a href="/shop">Shop</a><span>/</span><span>{item.name}</span></nav>
    <section className="product-detail-grid">
      <div className="product-gallery"><Photo key={file} className="primary-product" file={file} alt={`${item.name} in ${colors[color][0]}`}
        sizes={productGallerySizes} eager fetchPriority="high" />
        {item.slug === 'modern-armchair' && <div className="product-thumbnails">{colors.map(([label], index) => <button key={label} aria-label={`${label} photo`} aria-pressed={color === index} onClick={() => select(index)}><Photo file={variantImage(item, index)} sizes="(max-width: 809px) 69px, 92px" /></button>)}</div>}
      </div>
      <div className="product-summary"><h1>{item.name}</h1><p className="product-price">{item.price}{item.old && <s>{item.old}</s>}</p><p className="product-intro">{description}</p>
        <p className="product-color">Color <span>{colors[color][0]}</span></p><Swatches value={color} change={select} />
        <div className="purchase-row"><Quantity quantity={quantity} onChange={setQuantity} /><button className="solid-button" onClick={() => addToCart(item, color, quantity)}>Add to cart</button></div>
        <div className="product-benefits">{[['Free Shipping', 'On all orders'], ['Easy Returns', '7–10 business days'], ['Secure checkout', '7-Day Returns'], ['Support', 'Available online']].map(([label, text]) => <div key={label}><strong>{label}</strong><p>{text}</p></div>)}</div>
      </div>
    </section>
    <div className="product-disclosures">
      <details open><summary>A Closer Look</summary><p>{description}</p></details>
      <details><summary>Specifications</summary><dl><dt>Collection</dt><dd>{item.collection}</dd><dt>Category</dt><dd>{item.type}</dd><dt>Color</dt><dd>{colors[color][0]}</dd></dl></details>
      <details><summary>Shipping and returns</summary><p>Read our <a href="/legal/shipping">shipping guide</a> and <a href="/legal/refund-policy">returns and refunds policy</a>.</p></details>
    </div>
    <section className="detail-reviews"><h2 className="sub-title">Ideas for Everyday Use</h2><figure><Photo file={`${person.key}.jpg`} sizes="103px" /><div><blockquote>{person.quote}</blockquote><figcaption>{person.name}</figcaption></div></figure>
      <ArrowControls label="Room styling ideas" move={(direction) => setReview((review + direction + reviews.length) % reviews.length)} />
    </section>
    <section className="detail-related"><h2 className="sub-title">Other Pieces to Consider</h2><div className="product-grid">{related.map((product) => <ProductCard key={product.slug} item={product} />)}</div></section>
  </div>
}

const blogTopics = [['All', ''], ['Furniture Guides', 'furniture-guides'], ['Office Design', 'office-design'], ['Living Spaces', 'living-spaces']]

function BlogPage({ search }) {
  const category = blogTopics.find(([, slug]) => slug === new URLSearchParams(search).get('blog-category')) ?? blogTopics[0]
  const posts = category[1] ? articles.filter((article) => article.category === category[0]) : articles
  useEffect(refreshMotion, [category])

  return <>
    <PageBanner variant="blog" title="The Journal" text="Ideas for arranging a room, setting up a workspace, and finding furniture that fits" image="blog-banner.jpg" />
    <section className="page-width articles-list articles-index" aria-label="Journal articles">
      <div className="article-topics" data-page-reveal>
        <p>Browse by topic</p>
        <nav aria-label="Article topics">{blogTopics.map(([label, slug]) => <a className="filter-chip" key={label}
          aria-current={category[1] === slug ? 'page' : undefined} href={slug ? `/blog?blog-category=${slug}` : '/blog'}>{label}</a>)}</nav>
      </div>
      <div className={`blog-grid${category[1] ? '' : ' blog-grid-featured'}`} data-page-reveal>
        {posts.map((post) => <BlogCard key={post.slug} post={post} />)}
      </div>
    </section>
  </>
}

const articleGuides = {
  'design-styling-tips': [
    ['Start with a Day in the Room', 'Picture a weekday in the room. Notice where you sit, set things down, or need a light. Choose pieces for those moments first, then see what is still missing.'],
    ['Leave Room to Walk', 'A curved chair can soften a room full of straight lines. Check how much space it takes up and walk the route past it before you settle on a layout.'],
    ['Vary the Surfaces', 'Try putting visible wood grain alongside woven fabric and a matte surface. Keep the colors close enough that the different textures can stand out.'],
    ['Give a Favorite Piece Some Space', 'Leave a little open space beside the piece you want people to notice. Its shape and finish will be easier to see.'],
    ['Edit the Room After Using It', 'Use the new layout for a few days. Put away what gets in the way and keep the things you reach for or enjoy seeing.'],
  ],
  'office-setup-ideas': [['Clear a Stretch of Desk', 'Keep an open spot beside your everyday tools so you can spread out a notebook or move your keyboard when you need space.'], ['Watch Where the Light Falls', 'Check for glare on your screen as the sun moves. A task lamp can light the work in front of you when the room starts to darken.'], ['Adjust the Seat and Desk Together', 'Set your chair and work surface at heights that let your shoulders relax. Make sure you can shift position and stand up easily.']],
  'home-décor-inspiration': [['Start with What You Reach For', 'Place the piece you use the most first. Work out where the rest belongs based on how you move around it.'], ['Repeat a Familiar Detail', 'Pick up a wood tone or fabric texture from something you already own. Repeating it once is often enough to make a new piece feel at home.'], ['Leave a Clear Route', 'Give larger pieces room between them and keep the usual walking paths clear. The room will feel easier to cross and less crowded.']],
  'modern-living-essentials': [['Choose What You Use Every Day', 'Start with somewhere comfortable to sit, a surface within reach, and lighting for what you actually do in the room.'], ['Make the Room Easy to Cross', 'Walk from the doorway to the seats and storage. Move anything that makes you step around it or turn sideways.']],
  'workday-workspace-upgrade': [['Store Supplies by How Often You Use Them', 'Keep daily supplies within reach and give the occasional ones a spot off the desk. You’ll have more room for the task in front of you.'], ['Make Space to Change Position', 'Leave enough room around the desk to stand and stretch. Use the change in position to start a task that takes you away from the chair for a moment.']],
  'dining-mood-table-design': [['Make Space for the Meal', 'Leave a clear patch for serving dishes. Pull each chair back as though someone were getting up to check that there is enough room.'], ['Give the Table a Softer Light', 'Aim for an even, gentle light over the table. A cloth napkin or matte dish can bring texture without taking up more space.']],
  'comfort-driven-design': [['Try the Seat the Way You’ll Use It', 'Try the positions you actually sit in at home. Check whether the chair supports you while you read, lean back, or talk with someone beside you.'], ['Look Beyond the Cushion', 'Pay attention to where the seat ends behind your knees and where the backrest meets your back. The depth, angle, and fabric affect how comfortable it feels.']],
  'thoughtful-furniture-choices': [['Measure from the Door to the Room', 'Measure the space where the furniture will go and the narrowest points on the way there, including doorways and tight turns.'], ['Think About the Clean-Up', 'Consider how you’ll wipe the surface or clean the upholstery. Choose a finish you can look after with the time and supplies you already have.']],
}

function ArticlePage({ post }) {
  return <><PageBanner title={post.name} text={post.category} image={`blog-${post.image}.jpg`} />
    <article className="reading-width article-body"><a href="/blog" className="back-link"><Icon name="left" size={17} /> Back to the Journal</a>
      {articleGuides[post.slug].map(([heading, text], index) => <section key={heading}><h2>{heading}</h2><p>{text}</p>{index === 2 && <Photo file={`blog-${post.image}.jpg`} />}</section>)}
    </article>
    <section className="page-width articles-list related-articles"><h2 className="sub-title">Keep Reading</h2><div className="blog-grid">{articles.filter((item) => item !== post).slice(0, 3).map((item) => <BlogCard key={item.slug} post={item} />)}</div></section>
  </>
}

function ContactPage() {
  const [draft, setDraft] = useState('')
  function prepareMessage(event) {
    event.preventDefault()
    const fields = new FormData(event.currentTarget)
    const text = `${fields.get('message')}\n\n${fields.get('name')}\n${fields.get('email')}`
    setDraft(`mailto:support@furnexa.com?subject=${encodeURIComponent(fields.get('subject'))}&body=${encodeURIComponent(text)}`)
  }
  return <><PageBanner variant="contact" title="How Can We Help?" text="Get help finding a piece, planning a room, or checking an order." />
    <div className="page-width contact-layout">
      <div className="support-copy">
        <section className="contact-info" data-page-reveal="top 62%">
          <span className="contact-icon"><Icon name="support" size={24} /></span>
          <div><h2>Talk to Customer Care</h2><p>Call or email us to ask about an order or return. If you’re still deciding, we can help you compare pieces in the collection.</p>
            <dl><div><dt>Email</dt><dd><a href="mailto:support@furnexa.com">support@furnexa.com</a></dd></div>
              <div><dt>Phone</dt><dd><a href="tel:+15551234567">+1 (555) 123-4567</a></dd></div>
              <div><dt>Hours</dt><dd>Mon–Fri, 9am–6pm EST</dd></div></dl>
          </div>
        </section>
        <section className="contact-showroom">
          <div className="contact-info" data-page-reveal="top 88%">
            <span className="contact-icon"><Icon name="map" size={24} /></span>
            <div><h2>Visit the Showroom</h2><p>See how the finishes look in person, try a seat, and get a sense of how the pieces work together.</p>
              <address><Icon name="location" size={24} /><span>123 Modern Lane, Design City, CA 90001, USA</span></address>
            </div>
          </div>
          <div className="contact-map" data-page-reveal>
            <iframe title="Showroom map" src="https://maps.google.com/maps?q=California%2C%20USA&z=15&output=embed" loading="lazy" referrerPolicy="no-referrer" />
          </div>
        </section>
        <section className="contact-connect" data-page-reveal>
          <h2>Connect with DCRAFTS</h2><div className="contact-socials">
            {[['instagram', 'Instagram', 'https://www.instagram.com/'], ['facebook', 'Facebook', 'https://facebook.com/'], ['twitter', 'X', 'https://x.com/']].map(([icon, label, url]) =>
              <a key={icon} href={url} target="_blank" rel="noreferrer"><Icon name={icon} size={20} /><span>{label}</span></a>)}
          </div>
        </section>
      </div>
      <form className="contact-form" aria-labelledby="contact-form-title" onChange={() => setDraft('')} onSubmit={prepareMessage} data-page-reveal="top 62%">
        <div><h2 id="contact-form-title">Send Us a Note</h2><p>Let us know what you need help with.</p></div>
        <div className="contact-fields">
          <label htmlFor="contact-name">Name<input id="contact-name" name="name" placeholder="Taylor Reed" autoComplete="name" required /></label>
          <label htmlFor="contact-email">Email<input id="contact-email" name="email" type="email" placeholder="taylor@example.com" autoComplete="email" required /></label>
          <label htmlFor="contact-subject">Subject<select id="contact-subject" name="subject" defaultValue="General Inquiry"><option>General Inquiry</option></select></label>
          <label htmlFor="contact-message">Message<textarea id="contact-message" name="message" placeholder="Tell us about your question or order" rows="5" required /></label>
          {draft ? <p role="status"><a className="solid-button" href={draft}>Open email draft</a></p> : <Cta type="submit">Prepare Email</Cta>}
        </div>
      </form>
    </div></>
}

const questions = {
  'Orders and payment': [
    ['How do I add furniture to my cart?', 'Open a product, choose a color and quantity, and add it to your cart. This preview saves those choices in the browser you’re using.'],
    ['Which payment methods are available?', 'Contact customer care to confirm which payment methods you can use.'],
    ['Can I update or cancel an order I placed?', 'Get in touch as soon as possible and include your order details so we can look it up.'],
    ['Does DCRAFTS offer gift cards?', 'Ask customer care whether gift cards are available.'],
    ['Where do I enter a promo code?', 'When online ordering is available, enter a valid promo code at checkout.'],
    ['Does my cart stay saved between visits?', 'Open the preview again in the same browser to find the items you saved.'],
    ['Will I need to enter payment details here?', 'This preview leaves payments disabled and collects no payment information.'],
    ['Who can help me place an order?', 'Call customer care to talk through the ordering process.'],
  ],
  'Shipping and delivery': [['How can I check my delivery options?', 'See the shipping guide for delivery options and tracking information.'], ['How do I follow my delivery?', 'Check your shipping confirmation for tracking details. Customer care can help if you can’t find them.']],
  'Returns and exchanges': [['How do I start a return?', 'Contact customer care with your order details and the name of the item you’d like to return.'], ['Can I ask for an exchange?', 'We can check replacement stock and explain your exchange options.']],
  'Furniture care': [['How should I clean my furniture?', 'Follow the care instructions for the specific material and finish on your piece.'], ['How do I look after a wood surface?', 'Use coasters or mats to protect the surface and wipe up spills promptly.']],
}

function FaqPage() {
  const [selected, setSelected] = useState(Object.keys(questions)[0])
  return <><PageBanner title="Answers to Common Questions" text="Find answers about ordering, delivery, returns, and caring for your furniture." />
    <section className="page-width faq-layout" aria-label="Frequently asked questions">
      <div className="faq-topics" role="group" aria-label="FAQ topics">{Object.keys(questions).map((topic) => <button key={topic} onClick={() => setSelected(topic)} aria-pressed={topic === selected}>{topic}</button>)}</div>
      <div className="faq-answers" key={selected}>{questions[selected].map(([question, answer], index) => <details key={question} open={index === 0}><summary>{question}</summary><p>{answer}</p></details>)}</div>
    </section>
    <Banner title="Still Have a Question?" text="Get help comparing pieces and finding the right fit for your room." button="Get in touch" to="/contact-us" media="faq-banner.jpg" />
  </>
}

const policies = {
  shipping: ['Shipping Guide', ['Free standard shipping', 'Faster delivery options', 'Delivery outside your country', 'Tracking your delivery', 'Preparing for delivery', 'Reporting damage after delivery']],
  'refund-policy': ['Returns and Refunds', ['What qualifies for a return', 'Requesting a return', 'Refund method and timing', 'Requesting a replacement', 'What to include when reporting a problem', 'What to save if an item arrives damaged']],
  'privacy-policy': ['Privacy Policy', ['Cart details saved in your browser', 'How the contact form works', 'Payment information', 'Your cart between visits', 'Sending a contact message', 'Clearing saved cart details']],
  terms: ['Store Terms', ['Using this preview', 'Viewing product information', 'Price currency and payment availability', 'What a saved cart means', 'Checking delivery options', 'Image and font rights']],
}

const policyNotes = {
  shipping: ['Contact customer care to confirm which shipping services cover your address.', 'Ask about faster service before placing an order.', 'Your destination determines which services are available and how long delivery takes.', 'Use the tracking information in your shipping confirmation to follow your package.', 'Measure doorways in advance and clear the path from the entrance to the room.', 'Contact customer care with your order details and clear photos of the damage.'],
  'refund-policy': ['Return eligibility depends on the piece, its condition, and the terms of your order.', 'Tell customer care which piece you ordered and why you’re requesting a return.', 'Contact customer care to confirm how your refund will be issued and when you can expect it.', 'Ask us to check whether we have a replacement available.', 'Explain the issue and include photos and order details that help show what happened.', 'Keep the packaging and photograph the damage before contacting customer care.'],
  'privacy-policy': ['The cart stores your selected products, colors, and quantities in your browser.', 'The contact form uses the information you enter to prepare an email draft.', 'The preview collects no payment information.', 'A copy of your cart stays on this browser so you can return to it later.', 'Your contact details go with the message only if you send the draft from your email app.', 'Empty the cart or clear this site’s browser data to remove your saved selections.'],
  terms: ['This site is a preview of the DCRAFTS storefront.', 'Use the preview to explore the collection and read product details.', 'Prices are listed in US dollars. Payment is unavailable in the preview.', 'Adding a piece to the cart saves your selection in the preview.', 'Contact customer care to confirm delivery options before ordering.', 'Rights to the photographs and typefaces belong to their respective rights holders.'],
}

function PolicyPage({ slug }) {
  const [title, headings] = policies[slug]
  return <><PageBanner title={title} /><article className="reading-width article-body">{headings.map((heading, index) => <section key={heading}><h2>{index + 1}. {heading}</h2><p>{policyNotes[slug][index]}</p></section>)}<Cta to="/contact-us" plain>Get in touch</Cta></article></>
}

function CheckoutPage({ cart }) {
  const total = cart.reduce((sum, { item, quantity }) => sum + amount(item.price) * quantity, 0)
  return <><PageBanner title="Checkout" /><section className="reading-width article-body checkout-view" aria-label="Your Order Summary"><h2>Your Order Summary</h2>
    {cart.length ? <><ul>{cart.map(({ key, item, color, quantity }) => <li key={key}><span>{item.name} · {colors[color][0]} × {quantity}</span><span>{money(amount(item.price) * quantity)}</span></li>)}</ul><p className="checkout-total">Subtotal <strong>{money(total)}</strong></p><p>Online ordering is unavailable in this preview.</p></> : <p>Your cart is empty.</p>}
    <Cta to="/shop" plain>Return to the shop</Cta>
  </section></>
}

export function RoutePage({ path, search, cart, addToCart }) {
  const main = useRef(null)
  let [area, slug] = path.split('/').filter(Boolean)
  try { slug = decodeURIComponent(slug ?? '') } catch { slug = '' }
  const item = catalog.find((product) => product.slug === slug)
  const post = articles.find((article) => article.slug === slug)
  let page = <PageBanner title="Page not found" text="Try the shop or return to the home page to find what you need." />
  if (area === 'shop' && (!slug || Object.hasOwn(collectionsBySlug, slug))) page = <ShopPage collection={slug} />
  else if (area === 'shop' && item) page = <ProductPage item={item} addToCart={addToCart} />
  else if (area === 'blog' && !slug) page = <BlogPage search={search} />
  else if (area === 'blog' && post) page = <ArticlePage post={post} />
  else if (area === 'about-us') page = <AboutPage />
  else if (area === 'contact-us') page = <ContactPage />
  else if (area === 'faq') page = <FaqPage />
  else if (area === 'legal' && Object.hasOwn(policies, slug)) page = <PolicyPage slug={slug} />
  else if (area === 'checkout') page = <CheckoutPage cart={cart} />

  useEffect(() => {
    const title = document.querySelector('main h1')?.textContent
    if (title) document.title = `${title} - DCRAFTS`
    return () => { document.title = 'DCRAFTS - Furniture for Life at Home' }
  }, [path])

  useMotion((gsap) => {
    const motion = gsap.matchMedia()
    motion.add('(prefers-reduced-motion: no-preference)', () => {
      for (const item of main.current.querySelectorAll(pageReveals)) {
        gsap.from(item, { opacity: 0, y: 40, duration: 0.85, ease: 'power3.out',
          scrollTrigger: { trigger: item, start: item.dataset.pageReveal || 'top 84%', once: true },
        })
      }
    })
    return () => motion.revert()
  }, { scope: main, observe: pageReveals, rootMargin: '0px 0px -200px' })

  const fullHero = usesFullHero(path)
  return <main ref={main} className={`inner-page${fullHero ? ' inner-page-overlay' : ''}`} id="main-content">{page}</main>
}

export function usesFullHero(path) {
  const [area, slug] = path.split('/').filter(Boolean)
  return (area === 'about-us' || area === 'blog') && !slug || area === 'shop' && (!slug || Object.hasOwn(collectionsBySlug, slug))
}
