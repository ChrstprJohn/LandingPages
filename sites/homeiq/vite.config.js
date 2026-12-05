import { readFile } from 'node:fs/promises'
import { join } from 'node:path'
import { createServer, defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwind from '@tailwindcss/vite'
import routes from './src/routes.json'

function prerender() {
  let root
  return {
    name: 'homeiq-prerender',
    configResolved(config) { root = config.root },
    generateBundle: {
      order: 'post',
      async handler(_, bundle) {
        const html = bundle['index.html']
        if (html?.type !== 'asset') return
        const shell = String(html.source)
        const clientEntry = shell.match(/<script type="module"[^>]*><\/script>/)?.[0]
        const fontFaces = await readFile(join(root, 'public/layout/font-faces.css'), 'utf8')
        const layouts = new Map()
        const renderer = await createServer({
          root, configFile: false, appType: 'custom',
          esbuild: { jsx: 'automatic' },
          optimizeDeps: { noDiscovery: true, include: [] },
          ssr: { noExternal: ['gsap', '@gsap/react'] },
          server: { middlewareMode: true, watch: null, ws: false },
        })
        try {
          const { renderPage, renderPhotoPreload } = await renderer.ssrLoadModule('/src/prerender.jsx')
          for (const [path, { slug, layout }] of Object.entries(routes)) {
            const page = JSON.parse(await readFile(join(root, 'public/layout', slug + '.json'), 'utf8'))
            const data = JSON.stringify({ page, slug, layout, path }).replaceAll('<', '\\u003c')
            if (!layouts.has(layout)) layouts.set(layout, await readFile(join(root, 'public/layout', layout + '.css'), 'utf8'))
            const stylesheet = `<style data-homeiq-layout="${layout}">${layouts.get(layout)}</style>`
            const markup = renderPage(path, page, layout)
            let source = shell
              .replace('<link rel="icon"', () => `${renderPhotoPreload(page)}<link rel="icon"`)
              .replace(/<link rel="stylesheet" href="\/layout\/font-faces\.css"\s*\/?>/, () => `<style>${fontFaces}</style>`)
              .replace(/<link rel="stylesheet" crossorigin href="\/([^"]+\.css)">/, (link, file) => (
                bundle[file]?.type === 'asset' ? `<style>${bundle[file].source}</style>` : link
              ))
              .replace('</head>', () => `${stylesheet}</head>`)
              .replace('<div id="main"></div>', () => `<div id="main">${markup}</div><script type="application/json" id="homeiq-page-data">${data}</script>`)
            if (clientEntry) {
              source = source.replace(clientEntry, '').replace('</body>', () => (
                `${clientEntry.replace('type="module"', 'type="module" fetchpriority="low"')}</body>`
              ))
            }
            if (path === '/') html.source = source
            else this.emitFile({ type: 'asset', fileName: `${path.slice(1)}/index.html`, source })
            if (path === '/404') this.emitFile({ type: 'asset', fileName: '404.html', source })
          }
        } finally {
          await renderer.close()
        }
      },
    },
    configurePreviewServer(server) {
      server.middlewares.use((request, _response, next) => {
        const url = new URL(request.url, 'http://localhost')
        const path = url.pathname.replace(/\/+$/, '')
        if (path && Object.hasOwn(routes, path)) {
          request.url = `${path}/index.html${url.search}`
        }
        next()
      })
    },
  }
}

export default defineConfig({
  plugins: [react(), tailwind(), prerender()],
})
