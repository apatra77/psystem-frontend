import { Navigate, Outlet, useLocation } from 'react-router-dom'
import { useAuthStore } from '@/app/store/authStore'
import { ROUTES } from '../routes'

/**
 * Gate for every protected `/customer/*` page. Signed-out visitors land on the
 * public shop home (`/`) with the sign-in modal open, and are returned here after login.
 */
export default function CustomerAuthGuard({ children }) {
  const token = useAuthStore((s) => s.token)
  const location = useLocation()

  if (!token) {
    return (
      <Navigate
        to={ROUTES.root}
        replace
        state={{ authRedirect: `${location.pathname}${location.search}` }}
      />
    )
  }
  return children ?? <Outlet />
}
