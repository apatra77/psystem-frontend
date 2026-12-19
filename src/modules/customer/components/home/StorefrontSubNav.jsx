import { Link, useLocation } from 'react-router-dom'
import { Zap } from 'lucide-react'
import { PATHS } from '@/app/router/paths'
import { HOME_NAV } from '@/shared/mocks/customerHome'
import { colors } from '@/app/themes/colors'
import { SECTION_MAX, SECTION_X } from './layout'
import { isHomeNavActive, resolveHomeNavPath } from './categoryNav'

const ITEM_CLASS =
  'flex h-12 flex-shrink-0 items-center whitespace-nowrap border-b-2 px-4 text-[13px] font-semibold transition-colors'

/**
 * Category row under the public storefront header. `canNavigate(path)` decides
 * whether a click may follow the link (e.g. after the sign-in check); when it
 * returns false the click is swallowed and the visitor stays on the page.
 */
export default function StorefrontSubNav({ canNavigate }) {
  const { pathname } = useLocation()

  const guard = (path) => (event) => {
    if (canNavigate && !canNavigate(path)) event.preventDefault()
  }

  return (
    <div style={{ borderTop: '1px solid rgba(255,255,255,.05)' }}>
      <nav
        className={`${SECTION_MAX} ${SECTION_X} flex items-center overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden`}
        aria-label="Categories"
      >
        {HOME_NAV.map((item) => {
          const path = resolveHomeNavPath(item)
          const active = isHomeNavActive(item, pathname)
          return (
            <Link
              key={item.label}
              to={path}
              onClick={guard(path)}
              aria-current={active ? 'page' : undefined}
              className={`${ITEM_CLASS} hover:bg-white/[0.04] ${
                active ? 'border-[#40deaa] text-white' : 'border-transparent text-[#9dc3b4] hover:text-white'
              }`}
            >
              {item.label}
            </Link>
          )
        })}
        <Link
          to={PATHS.customer.offers}
          onClick={guard(PATHS.customer.offers)}
          aria-current={pathname === PATHS.customer.offers ? 'page' : undefined}
          className={`${ITEM_CLASS} ml-auto gap-1.5 font-bold hover:bg-white/[0.04] ${
            pathname === PATHS.customer.offers ? 'border-current' : 'border-transparent'
          }`}
          style={{ color: colors.gold }}
        >
          <Zap size={14} className="bolt-pulse" aria-hidden="true" />
          Offer Zone
        </Link>
      </nav>
    </div>
  )
}
