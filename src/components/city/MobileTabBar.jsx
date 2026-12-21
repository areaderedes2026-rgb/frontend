import { Link, NavLink } from 'react-router-dom'
import { ROUTES } from '../../utils/constants.js'
import { IconCalendar, IconFiles, IconHome, IconMapPin, IconUser } from './cityIcons.jsx'
import { MI_TRANCAS_HREF } from './cityNavConfig.js'

const TABS = [
  { to: ROUTES.home, label: 'Inicio', icon: IconHome, end: true },
  { to: ROUTES.services, label: 'Trámites', icon: IconFiles },
  { to: '/#mapa', label: 'Mapa', icon: IconMapPin, hash: true },
  { to: ROUTES.events, label: 'Agenda', icon: IconCalendar },
  { to: MI_TRANCAS_HREF, label: 'Mi Trancas', icon: IconUser, hash: true },
]

function tabClass({ isActive }) {
  return `flex min-h-11 min-w-11 flex-1 flex-col items-center justify-center gap-0.5 rounded-2xl px-1 py-1 text-[11px] font-semibold transition ${
    isActive ? 'text-city-blue' : 'text-city-muted hover:text-city-ink'
  }`
}

export function MobileTabBar() {
  return (
    <nav
      className="fixed inset-x-3 z-50 rounded-[22px] border border-city-border bg-white px-2 pt-1.5 shadow-city-card md:hidden"
      style={{ bottom: 'max(0.75rem, env(safe-area-inset-bottom))' }}
      aria-label="Navegación principal"
    >
      <ul className="flex items-stretch">
        {TABS.map((tab) => {
          const Icon = tab.icon
          if (tab.hash) {
            return (
              <li key={tab.label} className="flex flex-1">
                <Link to={tab.to} className={tabClass({ isActive: false })}>
                  <Icon className="h-5 w-5" />
                  {tab.label}
                </Link>
              </li>
            )
          }
          return (
            <li key={tab.to} className="flex flex-1">
              <NavLink to={tab.to} end={tab.end} className={tabClass}>
                <Icon className="h-5 w-5" />
                {tab.label}
              </NavLink>
            </li>
          )
        })}
      </ul>
    </nav>
  )
}
