import { createContext, useContext } from 'react'

export const CustomerAuthPromptContext = createContext(null)

/** Without a provider (e.g. admin portal) every action is treated as allowed. */
const PASSTHROUGH = {
  requireAuth: () => true,
  requestLogin: () => {},
}

/**
 * `requireAuth({ redirectTo, onAuthenticated })` returns true when a customer is
 * signed in; otherwise it opens the sign-in flow and returns false.
 */
export function useCustomerAuthPrompt() {
  return useContext(CustomerAuthPromptContext) ?? PASSTHROUGH
}
