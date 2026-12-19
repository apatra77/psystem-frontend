import { useLocation } from 'react-router-dom'

export const OWNER_PAGES = [
  'dashboard',
  'orders',
  'logistics',
  'products',
  'categories',
  'generic-names',
  'inventory',
  'discounts',
  'staff',
  'doctors',
  'store',
  'general-setting',
  'callback-requests',
  'profile',
]

export const ADMIN_BASE = '/admin'
export const ADMIN_LOGIN_PATH = `${ADMIN_BASE}/login`

export function pathToPage(pathname) {
  const segment = pathname.replace(/^\/admin\/?/, '').split('/')[0]
  return OWNER_PAGES.includes(segment) ? segment : 'dashboard'
}

export function pageToPath(page) {
  return `${ADMIN_BASE}/${page}`
}

export function useOwnerPage() {
  const { pathname } = useLocation()
  return pathToPage(pathname)
}
