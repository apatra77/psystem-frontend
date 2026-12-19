/**
 * Storage for the two independent login sessions: the customer storefront and
 * the admin portal. Each portal keeps its own token + profile snapshot, so
 * signing in or out of one never touches the other. The admin scope is named
 * `owner` internally to keep the stored keys (and existing admin logins) stable.
 *
 * Reads are scoped by the portal currently on screen (`/admin/*` → admin,
 * everything else → customer). Writes are scoped by the role the API returned.
 *
 * Dependency-free on purpose: the API layer and the auth store both import it.
 */
const KEYS = {
  customer: { token: 'authToken', user: 'authUser' },
  owner: { token: 'ownerAuthToken', user: 'ownerAuthUser' },
}

const OWNER_ROLES = new Set(['ADMIN', 'OWNER', 'STORE_ADMIN', 'STORE_OWNER', 'SUPER_ADMIN'])

const listeners = new Set()

const storage = () => {
  try {
    return typeof window !== 'undefined' ? window.localStorage : null
  } catch {
    return null
  }
}

export function isOwnerRole(role) {
  return OWNER_ROLES.has(String(role ?? '').toUpperCase())
}

export function scopeForRole(role) {
  return isOwnerRole(role) ? 'owner' : 'customer'
}

const BASE_PATH = (import.meta.env?.BASE_URL ?? '/').replace(/\/+$/, '')

/** Pathname relative to the app's base URL, so sub-path deployments scope correctly. */
export function appPathname() {
  if (typeof window === 'undefined') return '/'
  const { pathname } = window.location
  if (BASE_PATH && pathname.startsWith(BASE_PATH)) return pathname.slice(BASE_PATH.length) || '/'
  return pathname
}

/** `/admin/...` is the admin portal; bare `/admin` is the public landing page. */
export function isAdminPortalPath(pathname = appPathname()) {
  return pathname.startsWith('/admin/')
}

export function currentAuthScope() {
  return isAdminPortalPath() ? 'owner' : 'customer'
}

export function readSessionToken(scope = currentAuthScope()) {
  try {
    return storage()?.getItem(KEYS[scope].token) || null
  } catch {
    return null
  }
}

export function readSessionUserRaw(scope = currentAuthScope()) {
  try {
    return storage()?.getItem(KEYS[scope].user) || null
  } catch {
    return null
  }
}

export function readSessionUser(scope = currentAuthScope()) {
  const raw = readSessionUserRaw(scope)
  if (!raw) return null
  try {
    return JSON.parse(raw)
  } catch {
    return null
  }
}

export function writeSession(scope, { token, user }) {
  const s = storage()
  if (!s) return
  if (token !== undefined) {
    if (token) s.setItem(KEYS[scope].token, token)
    else s.removeItem(KEYS[scope].token)
  }
  if (user !== undefined) s.setItem(KEYS[scope].user, JSON.stringify(user))
  emit(scope)
}

export function clearSession(scope = currentAuthScope()) {
  const s = storage()
  s?.removeItem(KEYS[scope].token)
  s?.removeItem(KEYS[scope].user)
  emit(scope)
}

/** Notifies `fn(scope)` whenever a session is written or cleared, in this tab or another. */
export function subscribeSession(fn) {
  listeners.add(fn)
  return () => listeners.delete(fn)
}

function emit(scope) {
  listeners.forEach((fn) => fn(scope))
}

if (typeof window !== 'undefined') {
  window.addEventListener('storage', (event) => {
    if (event.key === KEYS.owner.token || event.key === KEYS.owner.user) emit('owner')
    if (event.key === KEYS.customer.token || event.key === KEYS.customer.user) emit('customer')
  })
}

/*
 * Before the split, owners were stored under the customer keys. Move any such
 * session across once so existing owner logins survive and the customer
 * storefront never inherits an owner token.
 */
;(() => {
  const legacy = readSessionUser('customer')
  if (!legacy || !isOwnerRole(legacy.role)) return
  const s = storage()
  if (!s) return
  const token = s.getItem(KEYS.customer.token)
  if (!readSessionToken('owner') && token) {
    s.setItem(KEYS.owner.token, token)
    s.setItem(KEYS.owner.user, JSON.stringify(legacy))
  }
  s.removeItem(KEYS.customer.token)
  s.removeItem(KEYS.customer.user)
})()
