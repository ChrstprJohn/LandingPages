import { renderToStaticMarkup, renderToString } from 'react-dom/server'
import { Page } from './page'
import { mobileAvif } from './photos'
import { heroPosters } from './hero-media'

export function renderPage(path, page, layout) {
  const url = new URL(path, 'https://homeiq.local')
  return renderToString(<Page page={page} url={url} layout={layout} restore={null} preRendered />)
}

function firstPriorityPhoto(nodes) {
  for (const node of nodes) {
    if (typeof node === 'string') continue
    const [tag, attrs, children = []] = node
    if (tag === 'img' && attrs.fetchpriority === 'high' && attrs.srcset) return attrs
    const photo = firstPriorityPhoto(children)
    if (photo) return photo
  }
}

export function renderPhotoPreload(page) {
  const photo = page.heroPhoto
    ? { srcset: page.heroPhoto.srcSet, sizes: '100vw' }
    : firstPriorityPhoto(page.nodes)
  if (!photo) return ''
  return renderToStaticMarkup(<>
    <link rel="preload" as="image" type="image/avif" media="(width < 768px)"
      imageSrcSet={mobileAvif(photo.srcset)} imageSizes={photo.sizes} fetchPriority="high" />
    <link rel="preload" as="image" media="(min-width: 768px)"
      imageSrcSet={page.heroPhoto ? heroPosters : photo.srcset} imageSizes={photo.sizes} fetchPriority="high" />
  </>)
}
