import { StrictMode } from 'react'
import { createRoot, hydrateRoot } from 'react-dom/client'
import App from './App.jsx'
import { applyTheme, loadTheme } from './themes.js'
import './styles.css'

applyTheme(loadTheme())
const container = document.getElementById('root')
const prerendered = container.dataset.prerendered === 'home' && location.pathname === '/'
const app = <StrictMode><App initialPath={prerendered ? '/' : undefined} /></StrictMode>
const root = prerendered ? hydrateRoot(container, app) : createRoot(container)
if (!prerendered) root.render(app)

if (import.meta.hot) import.meta.hot.dispose(() => root.unmount())
