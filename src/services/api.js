import { notifyUnauthorized } from '@/shared/api/tokenBridge'
import { readSessionToken } from './authSession'

export const API_BASE = 'https://rgmedicure.com/user'
export const PRODUCT_API_BASE = 'https://rgmedicure.com/product'
export const CART_API_BASE = 'https://rgmedicure.com/order'
export const PAYMENT_API_BASE = 'https://rgmedicure.com/payment'
export const INVENTORY_API_BASE = 'https://rgmedicure.com/inventory'
export const DOCTOR_API_BASE = 'https://rgmedicure.com/doctor'
let handlingUnauthorized = false

function handleUnauthorizedResponse() {
  if (handlingUnauthorized) return
  handlingUnauthorized = true
  try {
    notifyUnauthorized()
  } finally {
    handlingUnauthorized = false
  }
}

export async function parseJsonResponse(res) {
  let data = null
  try {
    data = await res.json()
  } catch {
    /* non-JSON body */
  }
  return data
}

export function getErrorMessage(data, status) {
  return (
    data?.message ??
    data?.error ??
    (typeof data === 'string' ? data : null) ??
    `Request failed (${status})`
  )
}

export function getAuthToken() {
  return readSessionToken()
}

export function authHeaders(extra = {}) {
  const headers = { Accept: 'application/json', ...extra }
  const token = getAuthToken()
  if (token) headers.Authorization = `Bearer ${token}`
  return headers
}

export async function authFetch(path, options = {}, baseUrl = API_BASE) {
  const res = await fetch(`${baseUrl}${path}`, {
    ...options,
    headers: {
      ...authHeaders(options.body ? { 'Content-Type': 'application/json' } : {}),
      ...options.headers,
    },
  })

  const data = await parseJsonResponse(res)
  if (res.status === 401) {
    handleUnauthorizedResponse()
  }
  if (!res.ok) throw new Error(getErrorMessage(data, res.status))
  return data
}
