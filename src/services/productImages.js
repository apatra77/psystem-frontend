import { PRODUCT_API_BASE } from './api'

/** Normalize product image URLs from the product API for use in `<img src>`. */
export function resolveProductImageUrl(url) {
  if (!url) return ''

  const value = String(url).trim()
  if (!value) return ''
  if (value.startsWith('data:')) return value
  if (value.startsWith('blob:')) return value

  const apiOrigin = new URL(PRODUCT_API_BASE).origin

  if (value.startsWith('/')) {
    return `${PRODUCT_API_BASE}${value}`
  }

  if (value.startsWith('http://') || value.startsWith('https://')) {
    try {
      const parsed = new URL(value)
      return `${apiOrigin}${parsed.pathname}${parsed.search}`
    } catch {
      return value
    }
  }

  return `${PRODUCT_API_BASE}/${value.replace(/^\/+/, '')}`
}