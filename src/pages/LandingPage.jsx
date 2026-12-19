import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import Header from '../components/landing/Header'
import Hero from '../components/landing/Hero'
import Features from '../components/landing/Features'
import CtaBanner from '../components/landing/CtaBanner'
import Footer from '../components/landing/Footer'
import DownloadModal from '../components/modals/DownloadModal'
import CallbackRequestModal from '@/modules/customer/components/CallbackRequestModal'
import { useCustomerAuthPrompt } from '@/app/providers/customerAuthPrompt'
import { colors } from '../theme/colors'

const DEFAULT_CUSTOMER_PATH = '/customer'

/** Public marketing page shown at `/admin`. */
export default function LandingPage() {
  const navigate = useNavigate()
  const { requireAuth } = useCustomerAuthPrompt()
  const [modal, setModal] = useState(null)

  /* Buttons may pass their click event here, so only a string counts as a target. */
  const openAuth = (target) => {
    const redirectTo = typeof target === 'string' && target ? target : DEFAULT_CUSTOMER_PATH
    if (requireAuth({ redirectTo })) navigate(redirectTo)
  }

  const openDownload = () => setModal('download')
  const openCallback = () => setModal('callback')

  return (
    <div
      className="min-h-screen w-full overflow-x-hidden"
      style={{
        fontFamily: "'Manrope', sans-serif",
        background: colors.pageBg,
        color: colors.text,
      }}
    >
      <Header onAuth={() => openAuth()} onNav={openAuth} onDownload={openDownload} onCallback={openCallback} />
      <Hero onAuth={openAuth} onDownload={openDownload} />
      <Features />
      <CtaBanner onAuth={openAuth} onDownload={openDownload} />
      <Footer />

      {modal === 'download' && <DownloadModal onClose={() => setModal(null)} />}
      {modal === 'callback' && <CallbackRequestModal onClose={() => setModal(null)} />}
    </div>
  )
}
