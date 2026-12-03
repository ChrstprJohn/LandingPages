import variants from './image-variants.json'

export const heroSizes = '(min-width: 1600px) 38.75vw, (min-width: 1200px) 620px, (min-width: 810px) 560px, min(360px, calc(100vw - 24px))'

export function photo(kind) {
  const [width, height, stem, widths] = variants[kind]
  const srcSet = widths.map(size => `/media/optimized/${stem}-${size}.webp ${size}w`).join(', ')
  return { width, height, srcSet }
}
