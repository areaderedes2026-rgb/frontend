import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { AnimatePresence, motion } from 'motion/react'
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom'
import {
  DEFAULT_HOME_EMERGENCY_CONTENT,
  getActiveEmergencyNumbers,
  mergeHomeEmergencyContent,
} from '../../data/homeEmergencyContent.js'
import { toTelHref } from '../../utils/telHref.js'
import { DEFAULT_HOME_LIVE_CONTENT } from '../../data/homeLiveContent.js'
import { useFdcPublic } from '../../hooks/useFdcPublic.js'
import { useSiteSearch } from '../../hooks/useSiteSearch.js'
import { useUiOverlay } from '../../context/uiOverlayContext.js'
import { preloadPublicRoute } from '../../routes/publicRoutePreload.js'
import { fetchHomeEmergencyContent } from '../../services/homeEmergencyService.js'
import { IconChevron, IconClose, IconMenu, IconPhone, IconSearch } from './cityIcons.jsx'
import { NavSearch } from './NavSearch.jsx'
import { RadioPlayer } from './RadioPlayer.jsx'
import {
  AREAS_LINK,
  ATTENTION_LINK,
  PARTICIPA_LINK,
  GOVERNMENT_LINKS,
  isDropdownLinkActive,
  MI_TRANCAS_HREF,
  NEWS_LINK,
  OUR_CITY_LINKS,
  SERVICES_LINK,
  START_LINKS,
} from './cityNavConfig.js'

const EASE = [0.22, 1, 0.36, 1]

function logoMark(solid, compact) {
  return (
    <NavLink
      to="/"
      end
      className="flex min-h-11 min-w-0 items-center gap-2 rounded-2xl pr-1 outline-none focus-visible:ring-2 focus-visible:ring-sky-300"
    >
      <img
        src="/escudo.webp"
        alt=""
        className={`rounded-full object-cover ${compact ? 'h-9 w-9' : 'h-10 w-10 min-[1200px]:h-11 min-[1200px]:w-11'}`}
        width={36}
        height={36}
      />
      <span className={`block truncate text-[15px] font-bold tracking-[-0.025em] ${solid ? 'text-city-ink' : 'text-white'}`}>
        Trancas
      </span>
    </NavLink>
  )
}

function desktopLinkClass(isActive, solid) {
  return `inline-flex min-h-11 items-center whitespace-nowrap rounded-full px-3 text-[13px] font-semibold tracking-[-0.01em] transition ${
    isActive
      ? solid
        ? 'bg-city-ink text-white'
        : 'bg-white/90 text-city-ink shadow-sm'
      : solid
        ? 'text-city-ink/80 hover:bg-slate-100'
        : 'text-white/90 hover:bg-white/12'
  }`
}

function Dropdown({ id, label, links, active, solid, open, setOpen, closeOther }) {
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

function MobileAccordion({ label, open, onToggle, children }) {
  return (
    <div>
      <button
        type="button"
        className="flex h-[52px] w-full items-center justify-between text-left text-[18px] font-semibold"
        aria-expanded={open}
        onClick={onToggle}
      >
        <span className="min-w-0 truncate">{label}</span>
        <IconChevron down className={`h-5 w-5 shrink-0 transition-transform duration-300 ${open ? 'rotate-180' : ''}`} />
      </button>
      <div className={`grid transition-[grid-template-rows] duration-300 ease-[cubic-bezier(.22,1,.36,1)] ${open ? 'grid-rows-[1fr]' : 'grid-rows-[0fr]'}`}>
        <div className="min-h-0 overflow-hidden">
          <div className="pb-2 pl-4">{children}</div>
        </div>
      </div>
    </div>
  )
}

export function CityNavBar({ overlay = false }) {
  const { isPublic: fdcPublic } = useFdcPublic()
  const { setMenuOpen, setSearchOpen } = useUiOverlay()
  const location = useLocation()
  const navigate = useNavigate()
  const [open, setOpen] = useState(false)
  const [govOpen, setGovOpen] = useState(false)
  const [cityOpen, setCityOpen] = useState(false)
  const [mobileGov, setMobileGov] = useState(false)
  const [mobileCity, setMobileCity] = useState(false)
  const [scrolled, setScrolled] = useState(false)
  const [hidden, setHidden] = useState(false)
  const [desktopSearch, setDesktopSearch] = useState(false)
  const [mobileSearchOpen, setMobileSearchOpen] = useState(false)
  const [emergencies, setEmergencies] = useState(DEFAULT_HOME_EMERGENCY_CONTENT.numbers)
  const lastY = useRef(0)
  const closeBtnRef = useRef(null)
  const desktopSearchBtnRef = useRef(null)
  const mobileSearchBtnRef = useRef(null)
  const headerRef = useRef(null)
  const panelRef = useRef(null)
  const {
    query: searchQuery,
    setQuery: setSearchQuery,
    items: searchItems,
    loading: searchLoading,
    error: searchError,
    reset: resetSearch,
  } = useSiteSearch(200)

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
    const sync = () => document.documentElement.style.setProperty('--navbar-h', `${el.offsetHeight}px`)
    sync()
    const ro = new ResizeObserver(sync)
    ro.observe(el)
    window.addEventListener('resize', sync)
    return () => {
      ro.disconnect()
      window.removeEventListener('resize', sync)
    }
  }, [overlay, scrolled, desktopSearch])

  useEffect(() => {
    document.documentElement.toggleAttribute('data-nav-hidden', hidden)
    return () => document.documentElement.removeAttribute('data-nav-hidden')
  }, [hidden])

  useEffect(() => {
    const onScroll = () => {
      const y = window.scrollY
      setScrolled(y > 24)
      if (open || mobileSearchOpen || desktopSearch) {
        setHidden(false)
        lastY.current = y
        return
      }
      const delta = y - lastY.current
      if (y > 72 && delta > 6) setHidden(true)
      else if (delta < -6 || y < 24) setHidden(false)
      lastY.current = y
    }
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [desktopSearch, mobileSearchOpen, open])

  useEffect(() => {
    document.body.style.overflow = open || mobileSearchOpen ? 'hidden' : ''
    return () => {
      document.body.style.overflow = ''
    }
  }, [mobileSearchOpen, open])

  useEffect(() => {
    setMenuOpen(open)
    setSearchOpen(mobileSearchOpen || desktopSearch)
  }, [desktopSearch, mobileSearchOpen, open, setMenuOpen, setSearchOpen])

  useEffect(() => {
    setOpen(false)
    setMobileSearchOpen(false)
    setDesktopSearch(false)
    resetSearch()
  }, [location.pathname, location.hash, resetSearch])

  useEffect(() => {
    let cancelled = false
    fetchHomeEmergencyContent()
      .then((remote) => {
        if (cancelled) return
        const merged = mergeHomeEmergencyContent(DEFAULT_HOME_EMERGENCY_CONTENT, remote || {})
        setEmergencies(getActiveEmergencyNumbers(merged))
      })
      .catch(() => {
        if (!cancelled) setEmergencies(DEFAULT_HOME_EMERGENCY_CONTENT.numbers.filter((n) => n.phone))
      })
    return () => {
      cancelled = true
    }
  }, [])

  const closeSearch = useCallback(() => {
    setDesktopSearch(false)
    setMobileSearchOpen(false)
    resetSearch()
    requestAnimationFrame(() => {
      if (window.matchMedia('(min-width: 1200px)').matches) desktopSearchBtnRef.current?.focus()
      else mobileSearchBtnRef.current?.focus()
    })
  }, [resetSearch])

  useEffect(() => {
    function onKey(e) {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault()
        if (window.matchMedia('(min-width: 1200px)').matches) setDesktopSearch(true)
        else setMobileSearchOpen(true)
      }
      if (e.key === 'Escape') {
        setOpen(false)
        // Solo si estaba abierto: si no, le robaría el foco a la página.
        if (desktopSearch || mobileSearchOpen) closeSearch()
      }
    }
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [closeSearch, desktopSearch, mobileSearchOpen])

  useEffect(() => {
    if (open) closeBtnRef.current?.focus()
  }, [open])

  useEffect(() => {
    if (!desktopSearch) return
    function onDoc(e) {
      if (panelRef.current && !panelRef.current.contains(e.target)) closeSearch()
    }
    document.addEventListener('mousedown', onDoc)
    return () => document.removeEventListener('mousedown', onDoc)
  }, [closeSearch, desktopSearch])

  const overlayPlacement = overlay && !scrolled
  const iconBtn = `inline-flex h-10 w-10 items-center justify-center rounded-full ${
    overlayPlacement ? 'bg-white/14 text-white' : 'bg-slate-100 text-city-ink'
  }`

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
      <NavLink to={SERVICES_LINK.to} className={({ isActive }) => desktopLinkClass(isActive, solid)}>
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
      <NavLink
        to={PARTICIPA_LINK.to}
        aria-label={PARTICIPA_LINK.ariaLabel}
        onMouseEnter={() => preloadPublicRoute(PARTICIPA_LINK.preload)}
        className={({ isActive }) => desktopLinkClass(isActive, solid)}
      >
        {PARTICIPA_LINK.label}
      </NavLink>
    </>
  )

  const mobileLinks = [...startLinks, NEWS_LINK, AREAS_LINK, SERVICES_LINK, ATTENTION_LINK, PARTICIPA_LINK]

  const bar = (
    <div
      ref={panelRef}
      className={`flex h-[60px] w-full min-w-0 items-center justify-between gap-2 px-3 min-[1200px]:h-[70px] min-[1200px]:px-3 ${
        overlayPlacement ? 'city-glass-nav text-white' : 'border border-city-border bg-white text-city-ink shadow-city-card'
      } rounded-[20px] min-[1200px]:rounded-[24px]`}
    >
      {logoMark(solid, true)}
      <nav
        className={`hidden min-w-0 flex-1 items-center justify-center gap-0.5 min-[1200px]:flex motion-safe:transition-[opacity,transform] motion-safe:duration-200 ${
          desktopSearch ? 'pointer-events-none -translate-y-1 opacity-0' : 'translate-y-0 opacity-100'
        }`}
        aria-label="Principal"
        aria-hidden={desktopSearch}
      >
        {navItems}
      </nav>
      <div className="flex min-w-0 shrink-0 items-center gap-1 min-[1200px]:gap-2">
        <div className="hidden min-[1200px]:flex min-[1200px]:min-w-0 min-[1200px]:items-center min-[1200px]:gap-2">
          {desktopSearch ? (
            <motion.div
              initial={{ flexGrow: 0, opacity: 0.6 }}
              animate={{ flexGrow: 1, opacity: 1 }}
              transition={{ duration: 0.35, ease: EASE }}
              className="min-w-0 flex-1"
            >
              <NavSearch
                query={searchQuery}
                setQuery={setSearchQuery}
                items={searchItems}
                loading={searchLoading}
                error={searchError}
                autoFocus
                suggestions={DEFAULT_HOME_LIVE_CONTENT.chips}
                onSelect={(item) => {
                  navigate(item.path)
                  closeSearch()
                }}
                onClose={closeSearch}
              />
            </motion.div>
          ) : (
            <button
              ref={desktopSearchBtnRef}
              type="button"
              className={iconBtn}
              aria-label="Buscar"
              onClick={() => setDesktopSearch(true)}
            >
              <IconSearch className="h-5 w-5" />
            </button>
          )}
          <Link
            to={MI_TRANCAS_HREF}
            className={`inline-flex h-11 items-center rounded-full px-5 text-sm font-semibold ${
              solid ? 'bg-city-ink text-white hover:bg-black' : 'bg-white text-city-ink hover:bg-white/90'
            }`}
          >
            Mi Trancas
          </Link>
        </div>
        <button
          ref={mobileSearchBtnRef}
          type="button"
          className={`${iconBtn} min-[1200px]:hidden`}
          aria-label="Buscar"
          onClick={() => {
            setOpen(false)
            setMobileSearchOpen(true)
          }}
        >
          <IconSearch className="h-5 w-5" />
        </button>
        <button
          type="button"
          className={`${iconBtn} min-[1200px]:hidden`}
          aria-label={open ? 'Cerrar menú' : 'Abrir menú'}
          aria-expanded={open}
          aria-controls="menu-ciudad-movil"
          onClick={() => setOpen((v) => !v)}
        >
          {open ? <IconClose className="h-5 w-5" /> : <IconMenu className="h-5 w-5" />}
        </button>
      </div>
    </div>
  )

  const mobileMenu =
    typeof document !== 'undefined' &&
    createPortal(
      <AnimatePresence>
        {open ? (
          <motion.div
            className="fixed inset-0 z-[80] min-[1200px]:hidden"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
          >
            <button type="button" className="absolute inset-0 bg-[#071018]/70" aria-label="Cerrar menú" onClick={() => setOpen(false)} />
            <motion.div
              id="menu-ciudad-movil"
              role="dialog"
              aria-modal="true"
              aria-label="Menú de navegación"
              initial={{ y: '-12%', opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: '-8%', opacity: 0 }}
              transition={{ duration: 0.35, ease: EASE }}
              className="absolute inset-0 flex flex-col bg-city-ink text-white"
            >
              <div className="flex h-[60px] items-center justify-between px-4 pt-[max(0px,env(safe-area-inset-top))]">
                {logoMark(false, true)}
                <button
                  ref={closeBtnRef}
                  type="button"
                  className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-white/14"
                  aria-label="Cerrar menú"
                  onClick={() => setOpen(false)}
                >
                  <IconClose className="h-5 w-5" />
                </button>
              </div>
              <nav
                className="min-h-0 flex-1 overflow-y-auto px-4 pb-[max(1.5rem,env(safe-area-inset-bottom))] pt-2"
                aria-label="Principal móvil"
              >
                {mobileLinks.slice(0, 2).map((link, i) => (
                  <motion.div
                    key={link.to}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.04 * i, duration: 0.3, ease: EASE }}
                  >
                    <NavLink
                      to={link.to}
                      end={link.end}
                      onClick={() => setOpen(false)}
                      className="flex h-[52px] items-center text-left text-[18px] font-semibold"
                    >
                      {link.label}
                    </NavLink>
                  </motion.div>
                ))}
                <MobileAccordion label="Gobierno" open={mobileGov} onToggle={() => setMobileGov((v) => !v)}>
                  {GOVERNMENT_LINKS.map((item) => (
                    <NavLink
                      key={item.to}
                      to={item.to}
                      end={Boolean(item.end)}
                      onClick={() => setOpen(false)}
                      className="flex h-11 items-center text-sm font-medium text-white/85"
                    >
                      {item.label}
                    </NavLink>
                  ))}
                </MobileAccordion>
                {mobileLinks.slice(2, 4).map((link) => (
                  <NavLink
                    key={link.to}
                    to={link.to}
                    end={link.end}
                    onClick={() => setOpen(false)}
                    className="flex h-[52px] items-center text-left text-[18px] font-semibold"
                  >
                    {link.label}
                  </NavLink>
                ))}
                <MobileAccordion label="Nuestra Ciudad" open={mobileCity} onToggle={() => setMobileCity((v) => !v)}>
                  {OUR_CITY_LINKS.map((item) => (
                    <NavLink
                      key={item.to}
                      to={item.to}
                      end={Boolean(item.end)}
                      onClick={() => setOpen(false)}
                      className="flex h-11 items-center text-sm font-medium text-white/85"
                    >
                      {item.label}
                    </NavLink>
                  ))}
                </MobileAccordion>
                <NavLink
                  to={ATTENTION_LINK.to}
                  onClick={() => setOpen(false)}
                  className="flex h-[52px] items-center text-left text-[18px] font-semibold"
                >
                  {ATTENTION_LINK.ariaLabel}
                </NavLink>
                <NavLink
                  to={PARTICIPA_LINK.to}
                  onClick={() => setOpen(false)}
                  className="flex h-[52px] items-center text-left text-[18px] font-semibold"
                >
                  {PARTICIPA_LINK.label}
                </NavLink>
                <Link
                  to={MI_TRANCAS_HREF}
                  onClick={() => setOpen(false)}
                  className="flex h-[52px] items-center text-left text-[18px] font-semibold"
                >
                  Mi Trancas
                </Link>
                <div className="mt-4 rounded-[24px] bg-white/8 p-4">
                  <RadioPlayer radio={DEFAULT_HOME_LIVE_CONTENT.radio} compact />
                </div>
                {emergencies.length ? (
                  <div className="mt-4">
                    <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-white/50">Emergencias</p>
                    <div className="mt-2 grid grid-cols-1 gap-2">
                      {emergencies.map((item) => (
                        <a
                          key={item.id}
                          href={toTelHref(item.phone)}
                          aria-label={`Llamar a ${item.label} de Trancas, ${item.phone}`}
                          className="flex min-h-11 items-center justify-between rounded-2xl bg-white/8 px-3 text-sm"
                        >
                          <span className="inline-flex items-center gap-2 font-semibold">
                            <IconPhone className="h-4 w-4" />
                            {item.label}
                          </span>
                          <span className="text-white/70">{item.phone}</span>
                        </a>
                      ))}
                    </div>
                  </div>
                ) : null}
              </nav>
            </motion.div>
          </motion.div>
        ) : null}
      </AnimatePresence>,
      document.body,
    )

  const searchLayer =
    typeof document !== 'undefined' &&
    createPortal(
      <AnimatePresence>
        {mobileSearchOpen ? (
          <motion.div
            className="fixed inset-0 z-[85] flex flex-col bg-city-ink min-[1200px]:hidden"
            role="dialog"
            aria-modal="true"
            aria-label="Buscar"
            initial={{ y: '-12%', opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: '-8%', opacity: 0 }}
            transition={{ duration: 0.35, ease: EASE }}
          >
            <div className="px-4 pt-[max(0.75rem,env(safe-area-inset-top))]">
              <NavSearch
                variant="mobile"
                query={searchQuery}
                setQuery={setSearchQuery}
                items={searchItems}
                loading={searchLoading}
                error={searchError}
                autoFocus
                suggestions={DEFAULT_HOME_LIVE_CONTENT.chips}
                onSelect={(item) => {
                  navigate(item.path)
                  closeSearch()
                }}
                onClose={closeSearch}
              />
            </div>
          </motion.div>
        ) : null}
      </AnimatePresence>,
      document.body,
    )

  return (
    <>
      <a
        href="#contenido-principal"
        className="skip-link"
      >
        Saltar al contenido
      </a>
      <header
        ref={headerRef}
        className={`z-50 transition-transform duration-300 ease-[cubic-bezier(.22,1,.36,1)] ${
          overlayPlacement ? 'pointer-events-none absolute inset-x-0 top-0' : 'fixed inset-x-0 top-0'
        } ${hidden ? 'max-[1199px]:-translate-y-[120%]' : 'translate-y-0'}`}
      >
        <div className="pointer-events-auto mx-3 mt-3 min-w-0 min-[400px]:mx-5 min-[1200px]:mx-6 min-[1200px]:mt-4">
          {bar}
        </div>
      </header>
      {mobileMenu}
      {searchLayer}
    </>
  )
}
