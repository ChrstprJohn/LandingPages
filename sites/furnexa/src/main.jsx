import { createRoot, hydrateRoot } from 'react-dom/client'
import { App } from './App'
import './styles.css'
import './pages.css'

const container = document.getElementById('root')
const prerendered = container.dataset.prerendered === 'home'
const root = prerendered ? hydrateRoot(container, <App initialPath="/" />) : createRoot(container)
if (!prerendered) root.render(<App />)

if (import.meta.hot) import.meta.hot.dispose(() => root.unmount())
