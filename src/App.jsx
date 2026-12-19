import { BrowserRouter, Navigate, Route, Routes, useLocation } from 'react-router-dom'
import PortalProviders from '@/app/providers/PortalProviders'
import CustomerAuthPromptProvider from '@/app/providers/CustomerAuthPromptProvider'
import CustomerRouter from '@/app/router/CustomerRouter'
import OwnerRouter from '@/modules/owner/router/OwnerRouter'
import AdminLoginPage from '@/modules/owner/pages/AdminLoginPage'
import { ADMIN_BASE, pageToPath } from '@/modules/owner/routes'
import LandingPage from '@/pages/LandingPage'
import CustomerLandingPage from '@/modules/customer/pages/CustomerLandingPage'

/** Vite's `base` (BASE_URL) without the trailing slash, so links stay relative to the deployment. */
const ROUTER_BASENAME = (import.meta.env.BASE_URL || '/').replace(/\/+$/, '') || '/'

/** Old `/owner/...` bookmarks open the same admin page. */
function LegacyOwnerRedirect() {
  const { pathname, search } = useLocation()
  const rest = pathname.replace(/^\/owner\/?/, '')
  return <Navigate to={`${rest ? `${ADMIN_BASE}/${rest}` : pageToPath('dashboard')}${search}`} replace />
}

export default function App() {
  return (
    <BrowserRouter basename={ROUTER_BASENAME}>
      <PortalProviders>
        <Routes>
          <Route element={<CustomerAuthPromptProvider />}>
            <Route index element={<CustomerLandingPage />} />
            <Route path="admin" element={<LandingPage />} />
            <Route path="customer/*" element={<CustomerRouter />} />
          </Route>
          <Route path="admin/login" element={<AdminLoginPage />} />
          <Route path="admin/*" element={<OwnerRouter />} />
          <Route path="owner/*" element={<LegacyOwnerRedirect />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </PortalProviders>
    </BrowserRouter>
  )
}
