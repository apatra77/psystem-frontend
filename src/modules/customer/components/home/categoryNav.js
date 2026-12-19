import { PATHS, buildPath } from '@/app/router/paths'

export function resolveHomeNavPath(item) {
  if (item.to && PATHS.customer[item.to]) return PATHS.customer[item.to]
  if (item.slug) return buildPath(PATHS.customer.category, { slug: item.slug })
  return PATHS.customer.home
}

export function isHomeNavActive(item, pathname) {
  const target = resolveHomeNavPath(item)
  if (item.to === 'consultation') return pathname === PATHS.customer.consultation
  if (item.slug) return pathname.includes(`/category/${item.slug}`)
  return pathname === target
}
