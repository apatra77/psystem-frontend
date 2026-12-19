import { ChevronLeft, LayoutGrid, Link2, Package, Users, ClipboardList, BarChart3, Archive, Stethoscope, Settings, PhoneCall } from 'lucide-react'
import { useOwnerPortal } from '../context/OwnerPortalContext'
import { useOwnerPage } from '../routes'
import { colors } from '@/theme/colors'

const NAV = [
  { section: 'OVERVIEW', items: [{ id: 'dashboard', label: 'Dashboard', icon: BarChart3 }] },
  {
    section: 'OPERATIONS',
    items: [
      { id: 'orders', label: 'Orders', icon: ClipboardList, badgeKey: 'totalOrdersCount', badgeStyle: 'mint' },
    ],
  },
  {
    section: 'CATALOG',
    items: [
      { id: 'products', label: 'Products', icon: Package },
      { id: 'categories', label: 'Categories', icon: LayoutGrid },
      { id: 'generic-names', label: 'Generic Names', icon: Link2 },
      { id: 'inventory', label: 'Inventory', icon: Archive, badgeKey: 'lowStockCount', badgeStyle: 'gold' },
    ],
  },
  {
    section: 'ORGANIZATION',
    items: [
      { id: 'staff', label: 'Staff & Roles', icon: Users },
      { id: 'doctors', label: 'Doctor Management', icon: Stethoscope },
    ],
  },
  {
    section: 'OTHERS',
    items: [
      { id: 'general-setting', label: 'Account Settings', icon: Settings },
      { id: 'callback-requests', label: 'Callback Requests', icon: PhoneCall },
    ],
  },
]

function NavItem({ id, label, icon: Icon, badgeKey, badgeStyle, expanded, active, onClick, badgeCount }) {
  const isActive = active === id
  return (
    <button
      type="button"
      onClick={() => onClick(id)}
      title={label}
      className="w-full flex items-center gap-[11px] px-3 py-2.5 rounded-[11px] text-[13px] font-bold transition-all cursor-pointer"
      style={{
        justifyContent: expanded ? 'flex-start' : 'center',
        background: isActive
          ? 'linear-gradient(135deg,rgba(64,222,170,.16),rgba(13,138,100,.08))'
          : 'transparent',
        color: isActive ? '#fff' : colors.textMuted,
        border: isActive ? '1px solid rgba(64,222,170,.3)' : '1px solid transparent',
      }}
    >
      <Icon size={18} strokeWidth={1.8} style={{ color: isActive ? colors.accent : colors.textDim, flexShrink: 0 }} />
      {expanded && (
        <>
          <span className="flex-1 text-left">{label}</span>
          {badgeKey && badgeCount > 0 && (
            <span
              className="text-[10.5px] font-extrabold rounded-full px-[7px] py-0.5 min-w-[8px] text-center"
              style={{
                background: badgeStyle === 'gold' ? colors.gold : colors.accent,
                color: colors.accentText,
              }}
            >
              {badgeCount}
            </span>
          )}
        </>
      )}
    </button>
  )
}

export default function Sidebar() {
  const page = useOwnerPage()
  const {
    goToPage,
    sidebarCollapsed,
    setSidebarCollapsed,
    totalOrdersCount,
    lowStockCount,
  } = useOwnerPortal()

  const expanded = !sidebarCollapsed
  const badges = { totalOrdersCount, lowStockCount }

  return (
    <aside
      className="flex-shrink-0 h-full overflow-y-auto overflow-x-hidden flex flex-col transition-[width] duration-200"
      style={{
        width: expanded ? 260 : 84,
        background: 'linear-gradient(180deg,#071008,#0a1712)',
        borderRight: `1px solid ${colors.borderSubtle}`,
      }}
      // padding: expanded ? '20px 14px' : '20px 12px',
    >
      <div className="flex items-center gap-2 px-2 pb-[18px]">
        <span
          className="w-[30px] h-[30px] rounded-[9px] flex items-center justify-center font-extrabold text-[17px] flex-shrink-0"
          style={{
            background: colors.primaryBtn,
            color: colors.accentText,
            boxShadow: '0 6px 18px rgba(64,222,170,0.45), inset 0 1px 2px rgba(255,255,255,0.5)',
          }}
        >
          ＋
        </span>
        {expanded && (
          <>
            <span className="font-extrabold text-sm tracking-tight text-white whitespace-nowrap">RG MEDICURE</span>
            <span
              className="text-[9.5px] font-extrabold tracking-wide px-[7px] py-[3px] rounded-[7px] whitespace-nowrap"
              style={{
                color: colors.purpleLight,
                background: 'rgba(178,135,255,0.15)',
                border: '1px solid rgba(178,135,255,0.32)',
              }}
            >
              ADMIN
            </span>
          </>
        )}
        <button
          type="button"
          onClick={() => setSidebarCollapsed(!sidebarCollapsed)}
          title="Collapse sidebar"
          className="ml-auto w-6 h-6 rounded-[7px] flex items-center justify-center flex-shrink-0 transition-colors hover:bg-white/8"
          style={{ color: colors.textDim }}
        >
          <ChevronLeft
            size={13}
            strokeWidth={2.2}
            style={{ transform: sidebarCollapsed ? 'rotate(180deg)' : 'none', transition: 'transform 0.2s' }}
          />
        </button>
      </div>

      {NAV.map(({ section, items }) => (
        <div key={section}>
          {expanded && (
            <div
              className="text-[10.5px] font-extrabold tracking-[0.16em] px-2.5 pt-4 pb-1.5 whitespace-nowrap"
              style={{ color: '#5f7d73' }}
            >
              {section}
            </div>
          )}
          {items.map((item) => (
            <NavItem
              key={item.id}
              {...item}
              expanded={expanded}
              active={page}
              onClick={goToPage}
              badgeCount={item.badgeKey ? badges[item.badgeKey] : 0}
            />
          ))}
        </div>
      ))}

      <div className="flex-1" />
    </aside>
  )
}
