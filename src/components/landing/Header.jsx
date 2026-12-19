import { ArrowRight, Menu, Phone, Smartphone, X } from 'lucide-react'
import { useState } from 'react'
import Logo from '../ui/Logo'
import { NAV_LINKS } from '../../data/landingData'
import { colors } from '../../theme/colors'

/**
 * Pre-login header: logo + badge, then either the marketing nav (`onNav`) or a
 * search field (`search`, rendered by the page), and the Download / Sign In /
 * Call Back actions. `subnav` renders as a second row inside the sticky header.
 *
 * Layout: nav / search sit inline from `lg`; below that the search drops to its
 * own full-width row and the nav moves into the menu. Download and Call Back
 * collapse to icons until `xl`, and below `md` all actions move into the menu.
 */
export default function Header({ search, subnav, onAuth, onNav, onDownload, onCallback }) {
  const [menuOpen, setMenuOpen] = useState(false)
  const [activeNav, setActiveNav] = useState(0)
  const showNav = Boolean(onNav) && !search
  const menuBreakpoint = showNav ? 'lg:hidden' : 'md:hidden'

  const selectNav = (index, path) => {
    setActiveNav(index)
    onNav?.(path)
  }

  return (
    <header
      className="sticky top-0 z-40 w-full backdrop-blur-lg"
      style={{
        background: colors.headerBg,
        borderBottom: `1px solid ${colors.borderSubtle}`,
      }}
    >
      <div className="max-w-7xl mx-auto px-5 md:px-8 xl:px-12">
        <div className="h-16 lg:h-[72px] flex items-center justify-between gap-4 xl:gap-6">
          <div className="flex items-center gap-2 flex-shrink-0">
            <Logo />
            <span
              className="hidden sm:block text-[9px] px-2 py-0.5 rounded-full font-black"
              style={{
                background: 'rgba(64,222,170,0.12)',
                color: colors.accent,
                border: '1px solid rgba(64,222,170,0.3)',
              }}
            >
              TRUSTED
            </span>
          </div>

          {search && <div className="hidden lg:flex min-w-0 flex-1">{search}</div>}

          {showNav && (
            <nav className="hidden lg:flex items-center gap-6 text-sm font-semibold" style={{ color: colors.textMuted }}>
              {NAV_LINKS.map((link, i) => (
                <button
                  key={link.label}
                  type="button"
                  onClick={() => selectNav(i, link.path)}
                  className="transition-colors relative group cursor-pointer bg-transparent border-0 p-0 font-semibold text-sm whitespace-nowrap"
                  style={{ color: i === activeNav ? colors.textBright : colors.textMuted }}
                >
                  {link.label}
                  <span
                    className="absolute -bottom-0.5 left-0 rounded-full transition-all duration-200"
                    style={{
                      height: 2,
                      width: i === activeNav ? '100%' : 0,
                      background: colors.accent,
                    }}
                  />
                  <span
                    className="absolute -bottom-0.5 left-0 w-0 h-0.5 rounded-full group-hover:w-full transition-all duration-200"
                    style={{ background: colors.accent }}
                  />
                </button>
              ))}
            </nav>
          )}

          <div className="hidden md:flex items-center gap-2.5 flex-shrink-0 whitespace-nowrap">
            <button
              type="button"
              onClick={onDownload}
              title="Download App"
              aria-label="Download App"
              className="flex items-center gap-2 px-3 xl:px-4 py-2 rounded-xl text-sm font-bold transition-all"
              style={{
                background: 'rgba(255,255,255,0.07)',
                border: `1px solid ${colors.borderStrong}`,
                color: colors.textBright,
              }}
            >
              <Smartphone size={15} style={{ color: colors.textSecondary }} />
              <span className="hidden xl:inline">Download App</span>
            </button>
            <button
              type="button"
              onClick={onAuth}
              className="flex items-center gap-2 px-5 py-2 rounded-xl text-sm font-bold shadow-md hover:shadow-lg hover:-translate-y-0.5 transition-all"
              style={{ background: colors.primaryBtn, color: colors.accentText }}
            >
              Sign In / Get Started
              <ArrowRight size={14} />
            </button>
            <button
              type="button"
              onClick={onCallback}
              title="Request Call Back"
              aria-label="Request Call Back"
              className="flex items-center gap-2 px-3 xl:px-4 py-2 rounded-xl text-sm font-bold transition-all"
              style={{
                background: 'rgba(64,222,170,0.08)',
                border: '1px solid rgba(64,222,170,0.45)',
                color: colors.textBright,
              }}
            >
              <Phone size={15} strokeWidth={2.2} style={{ color: colors.accent }} aria-hidden="true" />
              <span className="hidden xl:inline">Request Call Back</span>
            </button>
          </div>

          <button
            type="button"
            onClick={() => setMenuOpen(!menuOpen)}
            className={`${menuBreakpoint} w-9 h-9 flex items-center justify-center rounded-xl transition-colors`}
            style={{
              background: 'rgba(255,255,255,0.06)',
              color: colors.textHighlight,
            }}
            aria-label={menuOpen ? 'Close menu' : 'Open menu'}
            aria-expanded={menuOpen}
          >
            {menuOpen ? <X size={18} /> : <Menu size={18} />}
          </button>
        </div>

        {search && <div className="lg:hidden pb-3">{search}</div>}
      </div>

      {subnav}

      {menuOpen && (
        <div
          className={`${menuBreakpoint} px-5 py-4 shadow-lg space-y-3`}
          style={{
            background: colors.bgElevated,
            borderTop: `1px solid ${colors.borderSubtle}`,
          }}
        >
          {showNav &&
            NAV_LINKS.map((link, i) => (
              <button
                key={link.label}
                type="button"
                onClick={() => {
                  selectNav(i, link.path)
                  setMenuOpen(false)
                }}
                className="block w-full text-left text-sm font-semibold py-1 transition-colors cursor-pointer bg-transparent border-0"
                style={{ color: colors.textMuted }}
              >
                {link.label}
              </button>
            ))}
          <div className={`flex flex-col gap-2.5 md:hidden ${showNav ? 'pt-2' : ''}`}>
            <button
              type="button"
              onClick={() => {
                onDownload()
                setMenuOpen(false)
              }}
              className="flex items-center justify-center gap-2 py-2.5 rounded-xl text-sm font-bold transition-colors"
              style={{
                border: `1px solid ${colors.borderStrong}`,
                color: colors.textBright,
                background: 'rgba(255,255,255,0.07)',
              }}
            >
              <Smartphone size={15} />
              Download App
            </button>
            <button
              type="button"
              onClick={() => {
                onAuth()
                setMenuOpen(false)
              }}
              className="py-2.5 rounded-xl text-sm font-bold"
              style={{ background: colors.primaryBtn, color: colors.accentText }}
            >
              Sign In / Get Started
            </button>
            <button
              type="button"
              onClick={() => {
                onCallback?.()
                setMenuOpen(false)
              }}
              className="flex items-center justify-center gap-2 py-2.5 rounded-xl text-sm font-bold"
              style={{
                background: 'rgba(64,222,170,0.08)',
                border: '1px solid rgba(64,222,170,0.45)',
                color: colors.textBright,
              }}
            >
              <Phone size={15} strokeWidth={2.2} style={{ color: colors.accent }} />
              Request Call Back
            </button>
          </div>
        </div>
      )}
    </header>
  )
}
