import { createServer, defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { heroSizes, photo } from './src/photos.js'

function prerenderHome() {
  let root
  return {
    name: 'prerender-home',
    configResolved(config) { root = config.root },
    generateBundle: {
      order: 'post',
      async handler(_options, bundle) {
        const index = bundle['index.html']
        if (index?.type !== 'asset') return
        const template = String(index.source)
        const preloadMarker = '<!-- home-hero-preload -->'
        const shell = template.replace(preloadMarker, '')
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
          const preload = `<link rel="preload" as="image" type="image/webp" fetchpriority="high" imagesrcset="${photo('hero').srcSet}" imagesizes="${heroSizes}">`
          index.source = template.replace(preloadMarker, preload)
            .replace('<script type="module"', '<script type="module" fetchpriority="low"')
            .replace('<div id="root"></div>', () => `<div id="root" data-prerendered="home">${renderHome()}</div>`)
          this.emitFile({ type: 'asset', fileName: 'app.html', source: shell })
        } finally {
          await renderer.close()
        }
      },
    },
    configurePreviewServer(server) {
      server.middlewares.use((request, _response, next) => {
        const path = new URL(request.url, 'http://localhost').pathname
        if (path !== '/' && !path.includes('.') && request.headers.accept?.includes('text/html')) request.url = '/app.html'
        next()
      })
    },
  }
}

export default defineConfig({
  plugins: [react(), tailwindcss(), prerenderHome()],
})
