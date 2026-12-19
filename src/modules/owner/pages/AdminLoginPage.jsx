import { Navigate, useLocation, useNavigate } from 'react-router-dom'
import AuthModal from '@/components/modals/AuthModal'
import { colors } from '@/theme/colors'
import { useAdminSession } from '../hooks/useAdminSession'
import { ADMIN_BASE, pageToPath } from '../routes'

/** `/admin/login`. Non-admin accounts are rejected inside the modal before anything is stored. */
export default function AdminLoginPage() {
  const signedIn = useAdminSession()
  const navigate = useNavigate()
  const location = useLocation()
  const from = location.state?.from
  const destination = typeof from === 'string' && from.startsWith(`${ADMIN_BASE}/`) ? from : pageToPath('dashboard')

  if (signedIn) return <Navigate to={destination} replace />

  return (
    <div
      className="min-h-screen w-full"
      style={{ fontFamily: "'Manrope', sans-serif", background: colors.pageBg, color: colors.text }}
    >
      <AuthModal
        requireAdmin
        dismissible={false}
        heading="Admin portal sign in"
        onSuccess={() => navigate(destination, { replace: true })}
      />
    </div>
  )
}
