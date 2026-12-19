import { useEffect, useState } from 'react'
import Header from '@/components/landing/Header'
import ProductSearchAutocomplete from '@/modules/customer/components/ProductSearchAutocomplete'
import DownloadModal from '@/components/modals/DownloadModal'
import CallbackRequestModal from '@/modules/customer/components/CallbackRequestModal'
import StorefrontSubNav from '@/modules/customer/components/home/StorefrontSubNav'
import { useCustomerAuthPrompt } from '@/app/providers/customerAuthPrompt'
import { selectIsAuthenticated, useAuthStore } from '@/app/store/authStore'
import {
  AppTrustBand,
  CategoryAisles,
  FloatingOrderCallbackBar,
  HomeFooter,
  HomeHeader,
  HomeHero,
  OfferTicker,
  ProductRail,
} from '@/modules/customer/components/home'
import { colors } from '@/app/themes/colors'
import { useCatalogStore } from '@/app/store/catalogStore'
import { useCartStore } from '@/app/store/cartStore'
import {
  fetchCategories,
  fetchCustomerProductsPage,
  mapProductToRailItem,
} from '@/services/products'

const DEALS_RAIL = {
  id: 'deals',
  title: 'Deals of the day',
  sub: 'Refreshed every 24 hrs',
  accent: '#40deaa',
}

const DEALS_RAIL_SIZE = 5

/**
 * Storefront home, served publicly at `/` and to signed-in customers at `/customer`.
 * Signed-out visitors get the public header (sign in, download, call back);
 * every protected link or action on the page goes through the sign-in prompt.
 * Categories and the deals rail load from the product APIs on mount; sections
 * with no data are hidden.
 */
export default function CustomerLandingPage() {
  const isSignedIn = useAuthStore(selectIsAuthenticated)
  const { requireAuth, requestLogin } = useCustomerAuthPrompt()
  const [dealsItems, setDealsItems] = useState([])
  const [dealsLoading, setDealsLoading] = useState(true)
  const [callbackBarOpen, setCallbackBarOpen] = useState(true)
  const [publicModal, setPublicModal] = useState(null)
  const [publicQuery, setPublicQuery] = useState('')

  useEffect(() => {
    let cancelled = false

    ;(async () => {
      const [categories, catalogPage] = await Promise.all([
        fetchCategories().catch(() => []),
        fetchCustomerProductsPage([], { page: 0 }).catch(() => null),
      ])
      if (cancelled) return

      const catalog = useCatalogStore.getState()
      catalog.setCategoriesFromApi(categories)

      if (catalogPage) {
        catalog.mergeProducts(catalogPage.products)
        catalog.setTotalProducts(catalogPage.totalElements)
        setDealsItems(catalogPage.products.slice(0, DEALS_RAIL_SIZE).map(mapProductToRailItem))
      }
      setDealsLoading(false)
    })()

    return () => {
      cancelled = true
    }
  }, [])

  useEffect(() => {
    if (!isSignedIn) return
    useCartStore.getState().loadCart({ silent: true }).catch(() => {
      /* Header badge falls back to empty/local cart on failure. */
    })
  }, [isSignedIn])

  const publicSearch = (
    <ProductSearchAutocomplete
      value={publicQuery}
      onChange={setPublicQuery}
      variant="public"
      placeholder="Search medicines, salt composition, lab tests..."
      canNavigate={(path) => requireAuth({ redirectTo: path })}
    />
  )

  const showDeals = dealsLoading || dealsItems.length > 0

  return (
    <div
      className={`flex min-h-[100dvh] flex-col ${callbackBarOpen ? 'pb-[88px] sm:pb-[76px]' : ''}`}
      style={{ background: colors.pageBg, color: colors.text, overflowX: 'clip' }}
    >
      <OfferTicker />
      {isSignedIn ? (
        <HomeHeader />
      ) : (
        <Header
          search={publicSearch}
          subnav={<StorefrontSubNav canNavigate={(path) => requireAuth({ redirectTo: path })} />}
          onAuth={() => requestLogin()}
          onDownload={() => setPublicModal('download')}
          onCallback={() => setPublicModal('callback')}
        />
      )}

      <main className="flex-1">
        <HomeHero />
        <CategoryAisles />

        {showDeals && (
          <ProductRail rail={{ ...DEALS_RAIL, items: dealsItems }} loading={dealsLoading} />
        )}

        <AppTrustBand />
      </main>

      <HomeFooter />
      <FloatingOrderCallbackBar onDismiss={() => setCallbackBarOpen(false)} />

      {publicModal === 'download' && <DownloadModal onClose={() => setPublicModal(null)} />}
      {publicModal === 'callback' && <CallbackRequestModal onClose={() => setPublicModal(null)} />}
    </div>
  )
}
