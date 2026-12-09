const tokens = ['--brown', '--pink', '--cream', '--orange', '--hot']
const storageKey = 'dcdonut-theme'

export const themes = [
  ['current-pink', 'Pink', '#3B1E12', '#F9B9CF', '#FFF3E3', '#F2A541', '#FF5C9A'],
  ['orange-pop', 'Orange Pop', '#351C17', '#FFC58D', '#FFF5E8', '#FF9C4B', '#A81E59'],
  ['glaze-shop', 'Glaze Shop', '#153B2B', '#D4EBDD', '#FFFAF1', '#B8DAC4', '#B6283C'],
  ['espresso-caramel', 'Espresso & Caramel', '#321E16', '#EDD1AA', '#FFF5E7', '#E8A553', '#9C3E14'],
  ['pistachio-cream', 'Pistachio Cream', '#3B1E12', '#D8E6B1', '#FFF7E8', '#F0C97B', '#566625'],
  ['midnight-cocoa', 'Midnight Cocoa', '#271A17', '#EBD7C9', '#FBF2EA', '#DAB17F', '#8D4135'],
  ['ube-swirl', 'Ube Swirl', '#321B3F', '#E3D4F4', '#FFF8EC', '#F4CD78', '#723F99'],
  ['blueberry-milk', 'Blueberry Milk', '#162B42', '#D5E7FC', '#FFF8ED', '#F0C269', '#315DA6'],
  ['lemon-glaze', 'Lemon Glaze', '#33200D', '#FBE69A', '#FFF9E9', '#F4C268', '#815000'],
  ['cherry-diner', 'Cherry Diner', '#461E22', '#F6DDC6', '#FFF8EE', '#F0CAA0', '#A52A38'],
  ['toasted-coconut', 'Toasted Coconut', '#24322D', '#E8D9C4', '#FDF7EE', '#DBC09C', '#2F6E61'],
  ['strawberry-shortcake', 'Strawberry Shortcake', '#3B1E12', '#F9DFDE', '#FFF7EE', '#EDC28E', '#A23A53'],
]

export const defaultTheme = themes.find(([id]) => id === 'espresso-caramel')

export function loadTheme() {
  try {
    const id = localStorage.getItem(storageKey)
    return themes.find(theme => theme[0] === id) ?? defaultTheme
  } catch {
    return defaultTheme
  }
}

export function applyTheme([id, , ...colors]) {
  const root = document.documentElement
  root.dataset.theme = id
  tokens.forEach((token, index) => root.style.setProperty(token, colors[index]))
  document.querySelector('meta[name="theme-color"]')?.setAttribute('content', colors[1])
}

export function saveTheme(theme) {
  applyTheme(theme)
  try { localStorage.setItem(storageKey, theme[0]) } catch { /* The theme still applies to this page. */ }
}
