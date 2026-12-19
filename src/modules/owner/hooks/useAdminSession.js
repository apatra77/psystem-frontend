import { useEffect, useSyncExternalStore } from 'react'
import { clearSession, isOwnerRole, readSessionToken, readSessionUserRaw, subscribeSession } from '@/services/authSession'
import { isJwtExpired } from '@/shared/api/jwt'

function readAdminRole() {
  try {
    return JSON.parse(readSessionUserRaw('owner') ?? 'null')?.role ?? null
  } catch {
    return null
  }
}

/**
 * Whether a usable admin session exists. Reads the admin portal's own session
 * only (a customer login never counts) and drops expired or non-admin tokens.
 */
export function useAdminSession() {
  const token = useSyncExternalStore(subscribeSession, () => readSessionToken('owner'))
  const role = useSyncExternalStore(subscribeSession, readAdminRole)
  const expired = Boolean(token) && isJwtExpired(token)
  const invalid = expired || (Boolean(token) && !isOwnerRole(role))

  useEffect(() => {
    if (invalid) clearSession('owner')
  }, [invalid])

  return Boolean(token) && !invalid
}
