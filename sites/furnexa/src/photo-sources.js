import variants from './image-variants.json'

export const portraitHeroMedia = '(max-width: 809px) and (max-aspect-ratio: 3/5)'
export const portraitHeroSizes = 'max(100vw, 67vh)'
export const productGallerySizes = '(max-width: 809px) calc(100vw - 50px), min(50vw, 714px)'

export function photoSources(file) {
  const entry = variants[file]
  if (!entry) return null

  const [width, height, stem, widths, portraits] = entry
  const sources = (suffix, sizes) => sizes.map((size) => `/media/optimized/${stem}${suffix}-${size}.webp ${size}w`).join(', ')
  return {
    width,
    height,
    srcSet: sources('', widths),
    portraitSrcSet: portraits.length ? sources('-portrait', portraits) : undefined,
  }
}
