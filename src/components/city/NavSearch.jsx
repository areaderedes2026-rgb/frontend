import { useEffect, useMemo, useRef, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { DEFAULT_HOME_LIVE_CONTENT } from '../../data/homeLiveContent.js'
import { ROUTES } from '../../utils/constants.js'
import { pushRecentSearch, readRecentSearches } from '../../utils/searchRecent.js'
import { IconCalendar, IconClose, IconCone, IconFiles, IconHome, IconMapPin, IconSearch } from './cityIcons.jsx'

const GROUPS = [
  { id: 'news', label: 'Noticias', kinds: ['news'], icon: IconHome },
  { id: 'place', label: 'Lugares', kinds: ['place'], icon: IconMapPin },
  { id: 'work', label: 'Obras', kinds: ['work'], icon: IconCone },
  { id: 'service', label: 'Servicios / Trámites', kinds: ['area_service', 'service', 'page'], icon: IconFiles },
  { id: 'area', label: 'Áreas', kinds: ['area'], icon: IconHome },
  { id: 'event', label: 'Agenda', kinds: ['event'], icon: IconCalendar },
]

const FALLBACK_SUGGESTIONS = [
  { id: 'farmacia', label: 'Farmacia de turno', href: '#ahora-en-trancas' },
  { id: 'tasas', label: 'Pagar tasas', href: ROUTES.services },
  { id: 'recoleccion', label: 'Recolección', href: '/#tu-barrio' },
  { id: 'eventos', label: 'Eventos de esta semana', href: ROUTES.events },
]

function escapeRegExp(value) {
  return String(value).replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
}

function Highlight({ text, query }) {
  const q = query.trim()
  if (!q) return text
  const parts = String(text || '').split(new RegExp(`(${escapeRegExp(q)})`, 'ig'))
  return parts.map((part, i) =>
    part.toLowerCase() === q.toLowerCase() ? (
      <mark key={i} className="rounded-sm bg-sky-300/30 text-inherit">
        {part}
      </mark>
    ) : (
      <span key={i}>{part}</span>
    ),
  )
}

function SkeletonRows() {
  return (
    <div className="space-y-2 p-3" aria-hidden>
      {[0, 1, 2, 3].map((i) => (
        <div key={i} className="city-media-skeleton h-12 rounded-xl" />
      ))}
    </div>
  )
}

function groupItems(items) {
  return GROUPS.map((group) => ({
    ...group,
    items: items
      .filter((item) => {
        if (group.id === 'service') {
          return group.kinds.includes(item.kind) || String(item.path || '').startsWith('/services')
        }
        return group.kinds.includes(item.kind)
      })
      .slice(0, 4),
  })).filter((group) => group.items.length)
}

export function NavSearch({
  variant = 'desktop',
  query,
  setQuery,
  items,
  loading,
  error,
  onSelect,
  onClose,
  autoFocus,
  suggestions = DEFAULT_HOME_LIVE_CONTENT.chips,
}) {
  const navigate = useNavigate()
  const inputRef = useRef(null)
  const [active, setActive] = useState(0)
  const [recent, setRecent] = useState(readRecentSearches)
  const trimmed = query.trim()
  const grouped = useMemo(() => groupItems(items), [items])
  const flat = grouped.flatMap((g) => g.items)
  const chips = (suggestions && suggestions.length ? suggestions : FALLBACK_SUGGESTIONS).slice(0, 6)

  useEffect(() => {
    if (!autoFocus) return
    const t = requestAnimationFrame(() => inputRef.current?.focus())
    return () => cancelAnimationFrame(t)
  }, [autoFocus])

  const safeActive = flat.length ? Math.min(active, flat.length - 1) : 0

  function selectItem(item) {
    if (!item?.path) return
    setRecent(pushRecentSearch(trimmed || item.title))
    onSelect(item)
  }

  function onKeyDown(e) {
    if (e.key === 'Escape') {
      e.preventDefault()
      onClose()
      return
    }
    if (!flat.length) return
    if (e.key === 'ArrowDown') {
      e.preventDefault()
      setActive((i) => Math.min(flat.length - 1, i + 1))
    } else if (e.key === 'ArrowUp') {
      e.preventDefault()
      setActive((i) => Math.max(0, i - 1))
    } else if (e.key === 'Enter') {
      e.preventDefault()
      const item = flat[safeActive]
      if (item) selectItem(item)
    }
  }

  const emptyQuery = trimmed.length < 2
  const isMobile = variant === 'mobile'

  const panel = (
    <div className={`city-search-panel ${isMobile ? 'relative mt-3' : 'absolute left-0 right-0 top-full z-50 mt-2'}`}>
      {emptyQuery ? (
        <div className="p-4">
          {recent.length ? (
            <div className="mb-4">
              <p className="mb-2 text-[11px] font-semibold uppercase tracking-[0.14em] text-city-muted">Recientes</p>
              <ul className="space-y-1">
                {recent.map((term) => (
                  <li key={term}>
                    <button
                      type="button"
                      className="flex min-h-11 w-full items-center rounded-xl px-2 text-left text-sm font-semibold text-city-ink hover:bg-slate-50"
                      onClick={() => setQuery(term)}
                    >
                      {term}
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          ) : null}
          <p className="mb-2 text-[11px] font-semibold uppercase tracking-[0.14em] text-city-muted">Sugerencias</p>
          <div className="flex flex-wrap gap-2">
            {chips.map((chip) => (
              <Link
                key={chip.id}
                to={chip.href || '#'}
                onClick={onClose}
                className="city-press inline-flex h-9 items-center rounded-full border border-city-border bg-white px-3 text-sm font-semibold text-city-ink"
              >
                {chip.label}
              </Link>
            ))}
          </div>
        </div>
      ) : loading && items.length === 0 ? (
        <SkeletonRows />
      ) : error ? (
        <p className="p-5 text-sm text-city-muted">No pudimos buscar ahora. Probá de nuevo.</p>
      ) : items.length === 0 ? (
        <div className="p-5">
          <p className="text-sm font-semibold text-city-ink">No encontramos eso.</p>
          <p className="mt-1 text-sm text-city-muted">Probá con “farmacia”, “tasas” o el nombre de un trámite.</p>
        </div>
      ) : (
        <div className="max-h-[min(70dvh,28rem)] overflow-y-auto p-2">
          {grouped.map((group) => {
            const Icon = group.icon
            return (
              <section key={group.id} className="mb-2">
                <p className="px-2 py-1 text-[11px] font-semibold uppercase tracking-[0.14em] text-city-muted">
                  {group.label}
                </p>
                <ul>
                  {group.items.map((item) => {
                    const idx = flat.indexOf(item)
                    return (
                      <li key={`${item.path}-${idx}`}>
                        <button
                          type="button"
                          onMouseEnter={() => setActive(idx)}
                          onClick={() => selectItem(item)}
                          className={`flex min-h-11 w-full items-center gap-3 rounded-xl px-2 text-left ${
                            idx === safeActive ? 'bg-city-blue-soft' : 'hover:bg-slate-50'
                          }`}
                        >
                          <Icon className="h-4 w-4 shrink-0 text-city-muted" />
                          <span className="min-w-0">
                            <span className="block truncate text-sm font-semibold text-city-ink">
                              <Highlight text={item.title} query={trimmed} />
                            </span>
                            {item.subtitle ? (
                              <span className="block truncate text-xs text-city-muted">{item.subtitle}</span>
                            ) : null}
                          </span>
                        </button>
                      </li>
                    )
                  })}
                </ul>
              </section>
            )
          })}
          <button
            type="button"
            className="mt-1 flex min-h-11 w-full items-center justify-center rounded-xl text-sm font-semibold text-city-blue"
            onClick={() => {
              navigate(`${ROUTES.news}?q=${encodeURIComponent(trimmed)}`)
              onClose()
            }}
          >
            Ver todos los resultados
          </button>
        </div>
      )}
    </div>
  )

  if (isMobile) {
    return (
      <div className="flex min-h-0 flex-1 flex-col">
        <div className="flex items-center gap-2">
          <div className="flex min-h-11 min-w-0 flex-1 items-center gap-2 rounded-full bg-white/10 px-3">
            <IconSearch className="h-5 w-5 shrink-0 text-white/70" />
            <input
              ref={inputRef}
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              onKeyDown={onKeyDown}
              placeholder="Buscar en el sitio…"
              autoComplete="off"
              autoCorrect="off"
              spellCheck={false}
              enterKeyHint="search"
              className="min-w-0 flex-1 border-0 bg-transparent py-2 text-base text-white outline-none placeholder:text-white/45"
            />
          </div>
          <button type="button" onClick={onClose} className="inline-flex min-h-11 items-center px-2 text-sm font-semibold text-white">
            Cancelar
          </button>
        </div>
        <div className="min-h-0 flex-1 overflow-y-auto">{panel}</div>
      </div>
    )
  }

  return (
    <div className="relative min-w-0 flex-1">
      <div className="flex h-11 min-w-0 items-center gap-2 rounded-full bg-white/10 px-3">
        <IconSearch className="h-4 w-4 shrink-0 text-current opacity-70" />
        <input
          ref={inputRef}
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onKeyDown={onKeyDown}
          placeholder="Buscar en Trancas…"
          autoComplete="off"
          autoCorrect="off"
          spellCheck={false}
          className="min-w-0 flex-1 border-0 bg-transparent text-base outline-none"
        />
        <button type="button" onClick={onClose} aria-label="Cerrar búsqueda" className="inline-flex h-9 w-9 items-center justify-center rounded-full">
          <IconClose className="h-4 w-4" />
        </button>
      </div>
      {panel}
    </div>
  )
}
