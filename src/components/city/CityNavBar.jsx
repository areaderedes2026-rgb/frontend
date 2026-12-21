import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom'
import { DEFAULT_HOME_EMERGENCY_CONTENT, mergeHomeEmergencyContent } from '../../data/homeEmergencyContent.js'
import { useFdcPublic } from '../../hooks/useFdcPublic.js'
import { useSiteSearch } from '../../hooks/useSiteSearch.js'
import { preloadPublicRoute } from '../../routes/publicRoutePreload.js'
import { fetchHomeEmergencyContent } from '../../services/homeEmergencyService.js'
import { ROUTES } from '../../utils/constants.js'
import { SiteSearchPanel } from '../layout/SiteSearchPanel.jsx'
import {
  IconAccessibility,
  IconChevron,
  IconClose,
  IconMenu,
  IconPhone,
  IconSearch,
  IconUser,
} from './cityIcons.jsx'
import {
  AREAS_LINK,
  ATTENTION_LINK,
  GOVERNMENT_LINKS,
  isDropdownLinkActive,
  MI_TRANCAS_HREF,
  NEWS_LINK,
  OUR_CITY_LINKS,
  SERVICES_LINK,
  START_LINKS,
} from './cityNavConfig.js'

function logoMark(solid) {
  return (
    <NavLink
      to="/"
      end
      className="flex min-h-11 min-w-0 items-center gap-2.5 rounded-2xl pr-2 outline-none focus-visible:ring-2 focus-visible:ring-sky-300"
    >
      <img
        src="/favicon.png?v=2"
        alt=""
        className="h-10 w-10 rounded-full object-cover min-[1200px]:h-11 min-[1200px]:w-11"
        width={44}
        height={44}
      />
      <span className="min-w-0 leading-tight">
        <span className={`block text-[15px] font-bold tracking-[-0.025em] ${solid ? 'text-city-ink' : 'text-white'}`}>
          Trancas
        </span>
        <span
          className={`hidden text-[10px] font-semibold uppercase tracking-[0.14em] min-[1200px]:block ${
            solid ? 'text-city-muted' : 'text-white/75'
          }`}
        >
          Municipalidad · Tucumán
        </span>
      </span>
    </NavLink>
  )
}

function desktopLinkClass(isActive, solid) {
  return `inline-flex min-h-11 items-center rounded-full px-3.5 text-[13px] font-semibold tracking-[-0.01em] transition ${
    isActive
      ? solid
        ? 'bg-city-ink text-white'
        : 'bg-white/90 text-city-ink shadow-sm'
      : solid
        ? 'text-city-ink/80 hover:bg-slate-100'
        : 'text-white/90 hover:bg-white/12'
  }`
}

function AccessibilityMenu({ solid }) {
  const [open, setOpen] = useState(false)
  const [textLg, setTextLg] = useState(() => document.documentElement.classList.contains('city-text-lg'))
  const [contrast, setContrast] = useState(() =>
    document.documentElement.classList.contains('city-contrast'),
  )
  const ref = useRef(null)

  useEffect(() => {
    document.documentElement.classList.toggle('city-text-lg', textLg)
    document.documentElement.classList.toggle('city-contrast', contrast)
  }, [contrast, textLg])

  useEffect(() => {
    if (!open) return
    function onDoc(e) {
      if (ref.current && !ref.current.contains(e.target)) setOpen(false)
    }
    function onKey(e) {
      if (e.key === 'Escape') setOpen(false)
    }
    document.addEventListener('mousedown', onDoc)
    document.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('mousedown', onDoc)
      document.removeEventListener('keydown', onKey)
    }
  }, [open])

  return (
    <div className="relative" ref={ref}>
      <button
        type="button"
        aria-label="Opciones de accesibilidad"
        aria-expanded={open}
        onClick={() => setOpen((v) => !v)}
        className={`inline-flex h-11 w-11 items-center justify-center rounded-full transition focus:outline-none focus-visible:ring-2 focus-visible:ring-sky-300 ${
          solid ? 'text-city-ink hover:bg-slate-100' : 'text-white hover:bg-white/12'
        }`}
      >
        <IconAccessibility />
      </button>
      {open ? (
        <div
          role="dialog"
          aria-label="Accesibilidad"
          className="absolute right-0 top-[calc(100%+8px)] z-50 w-56 rounded-2xl border border-city-border bg-white p-3 text-city-ink shadow-city-card"
        >
          <p className="px-1 pb-2 text-xs font-semibold uppercase tracking-wide text-city-muted">Accesibilidad</p>
          <button
            type="button"
            className="flex min-h-11 w-full items-center justify-between rounded-xl px-2 text-sm font-semibold hover:bg-slate-50"
            onClick={() => setTextLg((v) => !v)}
            aria-pressed={textLg}
          >
            Texto más grande
            <span className="text-city-muted">{textLg ? 'On' : 'Off'}</span>
          </button>
          <button
            type="button"
            className="flex min-h-11 w-full items-center justify-between rounded-xl px-2 text-sm font-semibold hover:bg-slate-50"
            onClick={() => setContrast((v) => !v)}
            aria-pressed={contrast}
          >
            Mayor contraste
            <span className="text-city-muted">{contrast ? 'On' : 'Off'}</span>
          </button>
        </div>
      ) : null}
    </div>
  )
}

function Dropdown({
  id,
  label,
  links,
  active,
  solid,
  open,
  setOpen,
  closeOther,
}) {
  const ref = useRef(null)
  useEffect(() => {
    if (!open) return
    function onDoc(e) {
      if (ref.current && !ref.current.contains(e.target)) setOpen(false)
    }
    document.addEventListener('mousedown', onDoc)
    return () => document.removeEventListener('mousedown', onDoc)
  }, [open, setOpen])

  return (
    <div className="relative" ref={ref}>
      <button
        type="button"
        id={`${id}-btn`}
        aria-expanded={open}
        aria-haspopup="true"
        aria-controls={`${id}-menu`}
        onClick={() => {
          closeOther()
          setOpen((v) => !v)
        }}
        className={`${desktopLinkClass(active || open, solid)} gap-1`}
      >
        {label}
        <IconChevron down className={`h-3.5 w-3.5 transition ${open ? 'rotate-180' : ''}`} />
      </button>
      <div
        id={`${id}-menu`}
        role="menu"
        aria-labelledby={`${id}-btn`}
        hidden={!open}
        className={`absolute left-0 top-full z-50 mt-2 w-64 origin-top overflow-hidden rounded-2xl border shadow-city-card ${
          solid ? 'border-city-border bg-white' : 'border-white/15 bg-[#0f1b27]/95 text-white'
        }`}
      >
        <ul className="p-1.5">
          {links.map((item) => (
            <li key={item.to}>
              <NavLink
                to={item.to}
                role="menuitem"
                end={Boolean(item.end)}
                onMouseEnter={() => preloadPublicRoute(item.preload)}
                onFocus={() => preloadPublicRoute(item.preload)}
                onClick={() => setOpen(false)}
                className={({ isActive }) =>
                  `flex min-h-11 items-center rounded-xl px-3 text-sm font-semibold ${
                    isActive
                      ? solid
                        ? 'bg-city-blue-soft text-city-ink'
                        : 'bg-white/12 text-white'
                      : solid
                        ? 'text-city-ink hover:bg-slate-50'
                        : 'text-white/90 hover:bg-white/8'
                  }`
                }
              >
                {item.label}
              </NavLink>
            </li>
          ))}
        </ul>
      </div>
    </div>
  )
}

export function CityNavBar({ overlay = false }) {
  const { isPublic: fdcPublic } = useFdcPublic()
  const location = useLocation()
  const navigate = useNavigate()
  const [open, setOpen] = useState(false)
  const [govOpen, setGovOpen] = useState(false)
  const [cityOpen, setCityOpen] = useState(false)
  const [mobileGov, setMobileGov] = useState(false)
  const [mobileCity, setMobileCity] = useState(false)
  const [scrolled, setScrolled] = useState(false)
  const [mobileSearchOpen, setMobileSearchOpen] = useState(false)
  const [emergencies, setEmergencies] = useState(DEFAULT_HOME_EMERGENCY_CONTENT.numbers)
  const closeBtnRef = useRef(null)
  const headerRef = useRef(null)
  const {
    query: searchQuery,
    setQuery: setSearchQuery,
    items: searchItems,
    loading: searchLoading,
    reset: resetSearch,
  } = useSiteSearch()

  const startLinks = useMemo(
    () => (fdcPublic ? START_LINKS : START_LINKS.filter((link) => link.to !== '/fiesta-del-caballo')),
    [fdcPublic],
  )
  const govActive = isDropdownLinkActive(location.pathname, GOVERNMENT_LINKS)
  const cityActive = isDropdownLinkActive(location.pathname, OUR_CITY_LINKS)
  const solid = !overlay || scrolled

  useLayoutEffect(() => {
    const el = headerRef.current
    if (!el) return
    const sync = () => {
      document.documentElement.style.setProperty('--navbar-h', `${el.offsetHeight}px`)
    }
    sync()
    const ro = new ResizeObserver(sync)
    ro.observe(el)
    window.addEventListener('resize', sync)
    return () => {
      ro.disconnect()
      window.removeEventListener('resize', sync)
    }
  }, [overlay, scrolled])

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  useEffect(() => {
    document.body.style.overflow = open || mobileSearchOpen ? 'hidden' : ''
    return () => {
      document.body.style.overflow = ''
    }
  }, [mobileSearchOpen, open])

  useEffect(() => {
    setOpen(false)
    setMobileSearchOpen(false)
    resetSearch()
  }, [location.pathname, location.hash, resetSearch])

  useEffect(() => {
    let cancelled = false
    fetchHomeEmergencyContent()
      .then((remote) => {
        if (cancelled) return
        const merged = mergeHomeEmergencyContent(DEFAULT_HOME_EMERGENCY_CONTENT, remote || {})
        setEmergencies((merged.numbers || []).filter((n) => n.isActive !== false && n.phone))
      })
      .catch(() => {
        if (!cancelled) {
          setEmergencies(DEFAULT_HOME_EMERGENCY_CONTENT.numbers.filter((n) => n.phone))
        }
      })
    return () => {
      cancelled = true
    }
  }, [])

  useEffect(() => {
    function onKey(e) {
      if (e.key !== 'Escape') return
      setOpen(false)
      setMobileSearchOpen(false)
    }
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [])

  useEffect(() => {
    if (open) closeBtnRef.current?.focus()
  }, [open])

  const openSearch = useCallback(() => {
    if (overlay && location.pathname === '/') {
      window.dispatchEvent(new Event('trancas:focus-assistant'))
      return
    }
    setOpen(false)
    setMobileSearchOpen(true)
  }, [location.pathname, overlay])

  const navItems = (
    <>
      {startLinks.map((link) => (
        <NavLink
          key={link.to}
          to={link.to}
          end={link.end}
          aria-label={link.ariaLabel}
          onMouseEnter={() => preloadPublicRoute(link.preload)}
          className={({ isActive }) => desktopLinkClass(isActive, solid)}
        >
          {link.label}
        </NavLink>
      ))}
      <NavLink
        to={NEWS_LINK.to}
        onMouseEnter={() => preloadPublicRoute(NEWS_LINK.preload)}
        className={({ isActive }) => desktopLinkClass(isActive, solid)}
      >
        {NEWS_LINK.label}
      </NavLink>
      <Dropdown
        id="nav-gobierno"
        label="Gobierno"
        links={GOVERNMENT_LINKS}
        active={govActive}
        solid={solid}
        open={govOpen}
        setOpen={setGovOpen}
        closeOther={() => setCityOpen(false)}
      />
      <NavLink
        to={AREAS_LINK.to}
        end={AREAS_LINK.end}
        onMouseEnter={() => preloadPublicRoute(AREAS_LINK.preload)}
        className={({ isActive }) => desktopLinkClass(isActive, solid)}
      >
        {AREAS_LINK.label}
      </NavLink>
      <NavLink
        to={SERVICES_LINK.to}
        className={({ isActive }) => desktopLinkClass(isActive, solid)}
      >
        {SERVICES_LINK.label}
      </NavLink>
      <Dropdown
        id="nav-ciudad"
        label="Nuestra Ciudad"
        links={OUR_CITY_LINKS}
        active={cityActive}
        solid={solid}
        open={cityOpen}
        setOpen={setCityOpen}
        closeOther={() => setGovOpen(false)}
      />
      <NavLink
        to={ATTENTION_LINK.to}
        aria-label={ATTENTION_LINK.ariaLabel}
        className={({ isActive }) => desktopLinkClass(isActive, solid)}
      >
        {ATTENTION_LINK.label}
      </NavLink>
    </>
  )

  const overlayPlacement = overlay && !scrolled
  const bar = (
    <div
      className={`flex w-full items-center justify-between gap-2 px-2.5 min-[1200px]:px-3 ${
        overlayPlacement ? 'city-glass-nav' : 'border border-city-border bg-white shadow-city-card'
      } ${
        overlayPlacement
          ? 'h-[62px] rounded-[22px] min-[1200px]:h-[74px] min-[1200px]:rounded-[24px]'
          : 'h-[62px] rounded-[22px] min-[1200px]:h-[70px] min-[1200px]:rounded-[24px]'
      }`}
    >
      {logoMark(solid)}
      <nav className="hidden min-w-0 flex-1 items-center justify-center gap-0.5 min-[1200px]:flex" aria-label="Principal">
        {navItems}
      </nav>
      <div className="flex shrink-0 items-center gap-1">
        <button
          type="button"
          className={`inline-flex h-11 w-11 items-center justify-center rounded-full min-[1200px]:hidden ${
            solid ? 'text-city-ink hover:bg-slate-100' : 'text-white hover:bg-white/12'
          }`}
          aria-label="Buscar"
          onClick={openSearch}
        >
          <IconSearch />
        </button>
        <div className="hidden min-[1200px]:flex min-[1200px]:items-center min-[1200px]:gap-1">
          <AccessibilityMenu solid={solid} />
          <Link
            to={ROUTES.adminLogin}
            aria-label="Ingresar a Mi Trancas / administración"
            className={`inline-flex h-11 w-11 items-center justify-center rounded-full ${
              solid ? 'text-city-ink hover:bg-slate-100' : 'text-white hover:bg-white/12'
            }`}
          >
            <IconUser />
          </Link>
          <Link
            to={MI_TRANCAS_HREF}
            className={`inline-flex h-12 items-center rounded-full px-5 text-sm font-semibold ${
              solid ? 'bg-city-ink text-white hover:bg-black' : 'bg-white text-city-ink hover:bg-white/90'
            }`}
          >
            Mi Trancas
          </Link>
        </div>
        <button
          type="button"
          className={`inline-flex h-11 w-11 items-center justify-center rounded-full min-[1200px]:hidden ${
            solid ? 'bg-city-ink text-white' : 'bg-white text-city-ink'
          }`}
          aria-label={open ? 'Cerrar menú' : 'Abrir menú'}
          aria-expanded={open}
          aria-controls="menu-ciudad-movil"
          onClick={() => setOpen(true)}
        >
          <IconMenu />
        </button>
      </div>
    </div>
  )

  const mobileMenu =
    typeof document !== 'undefined' &&
    createPortal(
      <div
        className={`fixed inset-0 z-[80] min-[1200px]:hidden ${open ? '' : 'pointer-events-none'}`}
        aria-hidden={!open}
      >
        <div
          className={`absolute inset-0 bg-[#071018]/70 transition-opacity ${open ? 'opacity-100' : 'opacity-0'}`}
          onClick={() => setOpen(false)}
        />
        <div
          id="menu-ciudad-movil"
          role="dialog"
          aria-modal="true"
          aria-label="Menú de navegación"
          inert={open ? undefined : true}
          className={`absolute inset-0 flex flex-col bg-city-ink text-white transition-transform duration-300 ease-out ${
            open ? 'translate-y-0' : 'translate-y-full'
          }`}
        >
          <div className="flex items-center justify-between px-4 pt-[max(0.75rem,env(safe-area-inset-top))]">
            {logoMark(false)}
            <button
              ref={closeBtnRef}
              type="button"
              className="inline-flex h-11 w-11 items-center justify-center rounded-full bg-white/10"
              aria-label="Cerrar menú"
              onClick={() => setOpen(false)}
            >
              <IconClose />
            </button>
          </div>
          <nav className="min-h-0 flex-1 overflow-y-auto px-4 py-4 pb-[max(1.5rem,env(safe-area-inset-bottom))]" aria-label="Principal móvil">
            {[...startLinks, NEWS_LINK].map((link) => (
              <NavLink
                key={link.to}
                to={link.to}
                end={link.end}
                onClick={() => setOpen(false)}
                className={({ isActive }) =>
                  `flex min-h-12 items-center rounded-2xl px-3 text-base font-semibold ${
                    isActive ? 'bg-white/12' : 'hover:bg-white/6'
                  }`
                }
              >
                {link.label}
              </NavLink>
            ))}
            <button
              type="button"
              className="flex min-h-12 w-full items-center justify-between rounded-2xl px-3 text-base font-semibold"
              aria-expanded={mobileGov}
              onClick={() => setMobileGov((v) => !v)}
            >
              Gobierno
              <IconChevron down className={`transition ${mobileGov ? 'rotate-180' : ''}`} />
            </button>
            {mobileGov
              ? GOVERNMENT_LINKS.map((item) => (
                  <NavLink
                    key={item.to}
                    to={item.to}
                    end={Boolean(item.end)}
                    onClick={() => setOpen(false)}
                    className="flex min-h-11 items-center rounded-xl px-6 text-sm font-medium text-white/85"
                  >
                    {item.label}
                  </NavLink>
                ))
              : null}
            <NavLink
              to={AREAS_LINK.to}
              end
              onClick={() => setOpen(false)}
              className="flex min-h-12 items-center rounded-2xl px-3 text-base font-semibold"
            >
              {AREAS_LINK.label}
            </NavLink>
            <NavLink
              to={SERVICES_LINK.to}
              onClick={() => setOpen(false)}
              className="flex min-h-12 items-center rounded-2xl px-3 text-base font-semibold"
            >
              {SERVICES_LINK.label}
            </NavLink>
            <button
              type="button"
              className="flex min-h-12 w-full items-center justify-between rounded-2xl px-3 text-base font-semibold"
              aria-expanded={mobileCity}
              onClick={() => setMobileCity((v) => !v)}
            >
              Nuestra Ciudad
              <IconChevron down className={`transition ${mobileCity ? 'rotate-180' : ''}`} />
            </button>
            {mobileCity
              ? OUR_CITY_LINKS.map((item) => (
                  <NavLink
                    key={item.to}
                    to={item.to}
                    end={Boolean(item.end)}
                    onClick={() => setOpen(false)}
                    className="flex min-h-11 items-center rounded-xl px-6 text-sm font-medium text-white/85"
                  >
                    {item.label}
                  </NavLink>
                ))
              : null}
            <NavLink
              to={ATTENTION_LINK.to}
              onClick={() => setOpen(false)}
              className="flex min-h-12 items-center rounded-2xl px-3 text-base font-semibold"
            >
              {ATTENTION_LINK.ariaLabel}
            </NavLink>
            <Link
              to={MI_TRANCAS_HREF}
              onClick={() => setOpen(false)}
              className="mt-3 inline-flex min-h-12 items-center justify-center rounded-full bg-white px-5 text-sm font-semibold text-city-ink"
            >
              Mi Trancas
            </Link>
            {emergencies.length ? (
              <div className="mt-6 border-t border-white/10 pt-4">
                <p className="px-3 text-xs font-semibold uppercase tracking-[0.16em] text-white/50">Emergencias</p>
                <ul className="mt-2 space-y-1">
                  {emergencies.map((item) => (
                    <li key={item.id}>
                      <a
                        href={`tel:${String(item.phone).replace(/[^\d+]/g, '')}`}
                        className="flex min-h-11 items-center justify-between rounded-xl px-3 text-sm"
                      >
                        <span className="inline-flex items-center gap-2 font-semibold">
                          <IconPhone />
                          {item.label}
                        </span>
                        <span className="text-white/70">{item.phone}</span>
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            ) : null}
          </nav>
        </div>
      </div>,
      document.body,
    )

  const searchLayer =
    typeof document !== 'undefined' &&
    mobileSearchOpen &&
    createPortal(
      <div className="fixed inset-0 z-[85] flex flex-col min-[1200px]:hidden" role="dialog" aria-modal="true" aria-label="Buscar">
        <button type="button" className="absolute inset-0 bg-[#05060a]/78" aria-label="Cerrar búsqueda" onClick={() => setMobileSearchOpen(false)} />
        <div className="relative z-10 mx-3 mt-[max(0.75rem,env(safe-area-inset-top))] overflow-hidden rounded-[1.35rem] bg-[#14171d] p-4">
          <SiteSearchPanel
            variant="mobile"
            query={searchQuery}
            setQuery={setSearchQuery}
            items={searchItems}
            loading={searchLoading}
            onSelect={(item) => {
              navigate(item.path)
              setMobileSearchOpen(false)
              resetSearch()
            }}
            onClose={() => setMobileSearchOpen(false)}
            autoFocus
          />
        </div>
      </div>,
      document.body,
    )

  return (
    <>
      <a
        href="#contenido-principal"
        className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-[90] focus:rounded-full focus:bg-white focus:px-4 focus:py-2 focus:text-city-ink"
      >
        Saltar al contenido
      </a>
      <header
        ref={headerRef}
        className={`z-50 ${
          overlayPlacement
            ? 'pointer-events-none absolute inset-x-0 top-0'
            : 'fixed inset-x-0 top-0'
        }`}
      >
        <div
          className={`pointer-events-auto transition-all duration-300 ${
            overlayPlacement
              ? 'mx-[18px] mt-[18px] min-[1200px]:mx-[38px] min-[1200px]:mt-[38px]'
              : 'mx-3 mt-3 min-[1200px]:mx-4 min-[1200px]:mt-3'
          }`}
        >
          {bar}
        </div>
      </header>
      {mobileMenu}
      {searchLayer}
    </>
  )
}
