import { useCallback, useMemo, useRef, useState } from 'react'
import { Outlet, useLocation, useNavigate } from 'react-router-dom'
import AuthModal from '@/components/modals/AuthModal'
import ProfileSetupModal from '@/components/modals/ProfileSetupModal'
import { useAuthStore } from '@/app/store/authStore'
import { ROUTES } from '@/app/router/routes'
import { isOwnerRole, needsProfileSetup, skipProfileSetup } from '@/services/auth'
import { CustomerAuthPromptContext } from './customerAuthPrompt'

/**
 * Single owner of the customer sign-in flow: login modal → optional profile
 * completion → the destination (and action) the visitor originally asked for.
 *
 * Entry points:
 *  - `requireAuth({ redirectTo, onAuthenticated })` from click handlers.
 *  - `CustomerAuthGuard` bouncing a protected URL to `/` with
 *    `state.authRedirect`, which opens the modal here.
 */
export default function CustomerAuthPromptProvider({ children }) {
  const navigate = useNavigate()
  const location = useLocation()
  const token = useAuthStore((s) => s.token)
  const [step, setStep] = useState(null) // null | 'login' | 'profile'
  const [profileUser, setProfileUser] = useState(null)
  const pendingRef = useRef(null)

  const guardRedirect = !token ? location.state?.authRedirect ?? null : null
  const showLogin = step === 'login' || (step === null && Boolean(guardRedirect))

  const requestLogin = useCallback(({ redirectTo, onAuthenticated } = {}) => {
    pendingRef.current = { redirectTo: redirectTo || ROUTES.customer.home, onAuthenticated }
    setStep('login')
  }, [])

  const requireAuth = useCallback(
    (options = {}) => {
      if (useAuthStore.getState().token) return true
      requestLogin(options)
      return false
    },
    [requestLogin],
  )

  const reset = () => {
    pendingRef.current = null
    setProfileUser(null)
    setStep(null)
  }

  const finish = async () => {
    const pending = pendingRef.current
    reset()
    try {
      await pending?.onAuthenticated?.()
    } catch {
      /* the action surfaces its own error toast */
    }
    navigate(pending?.redirectTo || ROUTES.customer.home)
  }

  /* Stay on the public page the visitor is on; only drop the guard's redirect state. */
  const cancel = () => {
    reset()
    if (location.state?.authRedirect) {
      navigate(`${location.pathname}${location.search}`, { replace: true, state: null })
    }
  }

  const handleLoginSuccess = (user) => {
    if (!pendingRef.current) pendingRef.current = { redirectTo: guardRedirect || ROUTES.customer.home }
    if (isOwnerRole(user?.role)) {
      reset()
      navigate(ROUTES.admin.dashboard)
      return
    }
    if (needsProfileSetup(user)) {
      setProfileUser(user)
      setStep('profile')
      return
    }
    finish()
  }

  const value = useMemo(() => ({ requireAuth, requestLogin }), [requireAuth, requestLogin])

  return (
    <CustomerAuthPromptContext.Provider value={value}>
      {children ?? <Outlet />}

      {showLogin && <AuthModal onClose={cancel} onSuccess={handleLoginSuccess} />}

      {step === 'profile' && profileUser && (
        <ProfileSetupModal
          initialFullName={profileUser.fullName ?? ''}
          initialEmail={profileUser.email ?? ''}
          initialMobile={profileUser.mobile ?? ''}
          initialCountryCode={profileUser.countryCode ?? '+91'}
          initialAddress={profileUser.address ?? null}
          onComplete={finish}
          onSkip={() => {
            skipProfileSetup()
            finish()
          }}
        />
      )}
    </CustomerAuthPromptContext.Provider>
  )
}
