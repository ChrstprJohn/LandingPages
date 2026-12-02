import { createServer, defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { articles, catalog, collectionsBySlug } from './src/catalog.js'
import { photoSources, portraitHeroMedia, portraitHeroSizes, productGallerySizes } from './src/photo-sources.js'

const routeImages = new Map([
  ['/', ['hero-armchair.jpg']],
  ['/shop', ['shop-banner.png']],
  ['/about-us', ['about-banner.jpg']],
  ['/blog', ['blog-banner.jpg']],
  ...Object.keys(collectionsBySlug).map((name) => [`/shop/${name}`, ['shop-banner.png']]),
  ...catalog.map(({ slug, file, image }) => [`/shop/${slug}`, [file || `product-${image}.jpg`, productGallerySizes]]),
  ...articles.map(({ slug, image }) => [`/blog/${slug}`, [`blog-${image}.jpg`]]),
])

function pathnameOf(url) {
  const pathname = new URL(url, 'http://localhost').pathname.replace(/\/+$/, '') || '/'
  try { return decodeURIComponent(pathname) } catch { return pathname }
}

function preloadFor(html, route) {
  const image = routeImages.get(route === '/home' ? '/' : route)
  if (!image) return html.replace('    <!-- route-image-preloads -->\n', '')
  const [file, sizes = '100vw'] = image
  const { portraitSrcSet, srcSet } = photoSources(file)
  const link = (sources, imageSizes, media) =>
    `<link rel="preload" as="image" type="image/webp" fetchpriority="high" imagesrcset="${sources}" imagesizes="${imageSizes}"${media ? ` media="${media}"` : ''}>`
  const preloads = portraitSrcSet
    ? [link(portraitSrcSet, portraitHeroSizes, portraitHeroMedia), link(srcSet, sizes, `not all and ${portraitHeroMedia}`)]
    : [link(srcSet, sizes)]
  return html.replace('<!-- route-image-preloads -->', preloads.join('\n    '))
}

async function prerenderHome(shell, root) {
  const renderer = await createServer({
    root,
    configFile: false,
    esbuild: { jsx: 'automatic' },
    appType: 'custom',
    optimizeDeps: { noDiscovery: true, include: [] },
    server: { middlewareMode: true, watch: null, ws: false },
  })
  try {
    const { renderHome } = await renderer.ssrLoadModule('/src/static-home.jsx')
    return shell.replace('<div id="root"></div>', () => `<div id="root" data-prerendered="home">${renderHome()}</div>`)
  } finally {
    await renderer.close()
  }
}

function preloadRouteImages() {
  let root
  return {
    name: 'preload-route-images',
    configResolved(config) { root = config.root },
    transformIndexHtml(html, { originalUrl }) {
      return originalUrl ? preloadFor(html, pathnameOf(originalUrl)) : html
    },
    generateBundle: {
      order: 'post',
      async handler(_options, bundle) {
        const index = bundle['index.html']
        if (index?.type !== 'asset') return
        const shell = String(index.source)
        const home = preloadFor(shell, '/').replace('<script type="module"', '<script type="module" fetchpriority="low"')
        index.source = await prerenderHome(home, root)
        this.emitFile({ type: 'asset', fileName: 'app.html', source: preloadFor(shell, '') })
        for (const route of routeImages.keys()) {
          if (route === '/') continue
          this.emitFile({ type: 'asset', fileName: `${route.slice(1)}.html`, source: preloadFor(shell, route) })
        }
      },
    },
    configurePreviewServer(server) {
      server.middlewares.use((request, _response, next) => {
        const path = pathnameOf(request.url)
        if (path !== '/' && path !== '/home' && request.headers.accept?.includes('text/html') && !path.includes('.')) {
          request.url = routeImages.has(path) ? `${encodeURI(path)}.html` : '/app.html'
        }
        next()
      })
    },
  }
}

export default defineConfig({
  plugins: [react(), tailwindcss(), preloadRouteImages()],
})
