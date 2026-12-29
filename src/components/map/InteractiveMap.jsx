import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { MAP_CENTER } from '../../data/mapCatalog.js'
import { foldText, formatNear, haversineKm } from '../../data/neighborhoodsContent.js'
import { ROUTES } from '../../utils/constants.js'
import { placeStatus } from '../../utils/placeHours.js'
import { NewsIcon } from '../news/NewsIcon.jsx'
import { MapCanvas } from './MapCanvas.jsx'
import { MapGlyph } from './MapGlyph.jsx'
import { PlaceCard } from './PlaceCard.jsx'
import '../news/noticias.css'
import './mapa.css'

const FAR_KM = 60
const count = (n) => `${n} ${n === 1 ? 'lugar' : 'lugares'}`
const matches = (place, slug) => Boolean(slug) && (place.slug === slug || place.aliases?.includes(slug))
const isWide = () => window.matchMedia('(min-width: 1024px)').matches

function useLater(value, ms) {
  const [later, setLater] = useState(value)
  useEffect(() => {
    const timer = window.setTimeout(() => setLater(value), ms)
    return () => window.clearTimeout(timer)
  }, [value, ms])
  return later
}

/** Ubicación del vecino. Lejos de Trancas no sirve para ordenar: se avisa y no se usa. */
function useNearMe() {
  const [state, setState] = useState({ user: null, note: '', busy: false })

  function locate() {
    if (!navigator.geolocation) {
      setState({ user: null, note: 'Este navegador no puede dar tu ubicación.', busy: false })
      return
    }
    setState((prev) => ({ ...prev, note: '', busy: true }))
    navigator.geolocation.getCurrentPosition(
      ({ coords }) => {
        const user = { lat: coords.latitude, lng: coords.longitude }
        const km = haversineKm(user.lat, user.lng, MAP_CENTER.lat, MAP_CENTER.lng)
        setState(
          km > FAR_KM
            ? { user: null, note: `Estás a ${Math.round(km)} km de Trancas: te mostramos el mapa completo.`, busy: false }
            : { user, note: '', busy: false },
        )
      },
      (error) =>
        setState({
          user: null,
          note: error.code === 1 ? 'Para ver qué tenés cerca, permití la ubicación en el navegador.' : 'No pudimos encontrar tu ubicación. Probá de nuevo.',
          busy: false,
        }),
      { enableHighAccuracy: true, timeout: 10000, maximumAge: 60000 },
    )
  }
  return { ...state, locate }
}

function PlaceRow({ place, category, km, current, onSelect, onHover }) {
  const status = placeStatus(place.hours)
  const meta = [Number.isFinite(km) ? formatNear(km) : '', category?.name, place.note].filter(Boolean).join(' · ')
  return (
    <li>
      <button
        type="button"
        className="mp-row"
        aria-current={current || undefined}
        onClick={(event) => onSelect(place, event.currentTarget)}
        onPointerEnter={() => onHover(place.slug)}
        onPointerLeave={() => onHover('')}
      >
        <span className="mp-ico" style={{ '--c': place.color || category?.color }}>
          <MapGlyph icon={category?.icon} size={18} />
        </span>
        <span>
          <b>{place.name}</b>
          <small>
            {meta}
            {status ? <i data-open={status.open}> · {status.label}</i> : null}
          </small>
        </span>
      </button>
    </li>
  )
}

/**
 * Mapa con buscador, filtros por capa y lista. `embed` va dentro de una página; `full` ocupa la
 * pantalla en /mapa. Sin capas marcadas se ven todas. `onChange` avisa qué se está viendo.
 */
export function InteractiveMap({
  places,
  categories,
  status = 'ready',
  onRetry,
  variant = 'embed',
  heading = null,
  initialSlug = '',
  initialLayer = '',
  onChange,
}) {
  const embed = variant === 'embed'
  const [layers, setLayers] = useState(() => initialLayer.split(',').filter(Boolean))
  const [query, setQuery] = useState('')
  const [slug, setSlug] = useState(initialSlug)
  const [hovered, setHovered] = useState('')
  const [listOpen, setListOpen] = useState(false)
  const { user, note, busy, locate } = useNearMe()
  const card = useRef(null)
  const opener = useRef(null)
  const search = useRef(null)

  const bySlug = useMemo(() => new Map(categories.map((category) => [category.slug, category])), [categories])
  const chips = useMemo(() => {
    const totals = new Map()
    for (const place of places) totals.set(place.categorySlug, (totals.get(place.categorySlug) || 0) + 1)
    return categories.filter((category) => totals.has(category.slug)).map((category) => ({ ...category, total: totals.get(category.slug) }))
  }, [places, categories])
  const active = useMemo(() => layers.filter((layer) => chips.some((chip) => chip.slug === layer)), [layers, chips])

  const words = foldText(query).split(/\s+/).filter(Boolean).join(' ')
  const shown = useMemo(() => {
    const list = places.filter((place) => {
      if (active.length && !active.includes(place.categorySlug)) return false
      if (!words) return true
      const text = foldText(`${place.name} ${place.address} ${place.description} ${bySlug.get(place.categorySlug)?.name}`)
      return words.split(' ').every((word) => text.includes(word))
    })
    const near = user ? list.map((place) => ({ place, km: haversineKm(user.lat, user.lng, place.lat, place.lng) })) : list.map((place) => ({ place }))
    return near.sort((a, b) => (user ? a.km - b.km : a.place.name.localeCompare(b.place.name, 'es')))
  }, [places, active, words, user, bySlug])

  const selected = useMemo(() => places.find((place) => matches(place, slug)) || null, [places, slug])
  const pins = useMemo(() => shown.map((item) => item.place), [shown])
  const filtered = Boolean(words) || active.length > 0
  const results = useLater(filtered ? pins : null, 260)

  const layerKey = active.join(',')
  useEffect(() => {
    if (status === 'ready') onChange?.({ slug: selected?.slug || '', layer: layerKey })
  }, [onChange, status, selected, layerKey])

  const select = useCallback((place, from = null) => {
    opener.current = from
    setSlug(place.slug)
    setQuery('')
    setListOpen(false)
  }, [])

  const close = useCallback(() => {
    setSlug('')
    const back = opener.current?.isConnected && opener.current.offsetParent ? opener.current : null
    back?.focus({ preventScroll: true })
    opener.current = null
  }, [])

  // Quien eligió desde la lista sigue en la ficha con el teclado o el lector.
  useEffect(() => {
    if (selected && opener.current) card.current?.focus({ preventScroll: true })
  }, [selected])

  useEffect(() => {
    if (!selected) return undefined
    const onKey = (event) => {
      if (event.key === 'Escape' && !event.defaultPrevented && !document.querySelector('dialog[open]')) close()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [selected, close])

  const toggleLayer = (layer) => {
    setSlug('')
    setLayers(active.includes(layer) ? active.filter((item) => item !== layer) : [...active, layer])
  }

  const colorOf = useCallback((place) => place.color || bySlug.get(place.categorySlug)?.color || '#0B1220', [bySlug])
  const iconOf = useCallback((place) => bySlug.get(place.categorySlug)?.icon, [bySlug])
  const padding = useCallback(
    (withCard) => {
      if (isWide()) return { top: 0, left: withCard ? 360 : 0, bottom: 0 }
      return { top: embed ? 0 : 130, left: 0, bottom: withCard ? (card.current?.offsetHeight ?? 220) : embed ? 0 : 70 }
    },
    [embed],
  )

  const ready = status === 'ready'
  const summary = !ready ? '' : shown.length ? count(shown.length) : places.length ? 'Sin resultados' : ''

  return (
    <div className={`nt mp mp--${variant}`} data-query={words ? '' : undefined} data-list={listOpen || undefined} data-card={selected ? '' : undefined}>
      <div className="mp-panel">
        <div className="mp-top">
          {heading}
          <div className="mp-find">
            <label className="mp-search">
              <NewsIcon name="search" size={18} />
              <span className="sr-only">Buscar un lugar</span>
              <input
                ref={search}
                type="text"
                enterKeyHint="search"
                autoComplete="off"
                value={query}
                placeholder="Buscar un lugar o una calle"
                onChange={(event) => setQuery(event.target.value)}
                onKeyDown={(event) => {
                  if (event.key === 'Enter' && words && shown.length) select(shown[0].place, event.currentTarget)
                  if (event.key === 'Escape' && query) {
                    event.preventDefault()
                    event.stopPropagation()
                    setQuery('')
                  }
                }}
              />
              {query ? (
                <button
                  type="button"
                  aria-label="Borrar la búsqueda"
                  onClick={() => {
                    setQuery('')
                    search.current.focus()
                  }}
                >
                  <NewsIcon name="close" size={14} />
                </button>
              ) : null}
            </label>
            <button type="button" className="mp-near" data-on={user ? '' : undefined} disabled={busy} aria-label="Ver qué tengo cerca" title="Cerca de mí" onClick={locate}>
              <NewsIcon name="locate" size={20} />
            </button>
          </div>
          {chips.length > 1 ? (
            <div className="mp-chips" role="group" aria-label="Filtrar por tipo de lugar">
              <button type="button" aria-pressed={!active.length} onClick={() => setLayers([])}>
                Todo
              </button>
              {chips.map((chip) => (
                <button key={chip.slug} type="button" aria-pressed={active.includes(chip.slug)} style={{ '--c': chip.color }} onClick={() => toggleLayer(chip.slug)}>
                  <MapGlyph icon={chip.icon} size={16} />
                  {chip.name} <small>{chip.total}</small>
                </button>
              ))}
            </div>
          ) : null}
          {note ? <p className="mp-note">{note}</p> : null}
        </div>

        <div className="mp-list">
          <div className="mp-list__head">
            <p role="status">
              <b>{summary}</b>
              {ready && user && shown.length ? ' · primero lo más cerca' : ''}
            </p>
            <button type="button" aria-expanded={listOpen} onClick={() => setListOpen((open) => !open)}>
              {listOpen ? 'Cerrar' : 'Ver lista'} <NewsIcon name="down" size={16} />
            </button>
          </div>
          {status === 'loading' ? (
            <div aria-busy="true" aria-label="Cargando los lugares">
              {[1, 2, 3, 4, 5, 6].map((n) => (
                <span key={n} className="nt-sk mp-sk" />
              ))}
            </div>
          ) : status === 'error' ? (
            <div className="mp-empty" role="alert">
              <b>No pudimos cargar los lugares</b>
              <p>Revisá tu conexión y volvé a intentar.</p>
              <button type="button" className="nt-btn nt-btn--ink" onClick={onRetry}>
                Reintentar
              </button>
            </div>
          ) : shown.length ? (
            <ul>
              {shown.map(({ place, km }) => (
                <PlaceRow
                  key={place.slug}
                  place={place}
                  category={bySlug.get(place.categorySlug)}
                  km={km}
                  current={place === selected}
                  onSelect={select}
                  onHover={setHovered}
                />
              ))}
            </ul>
          ) : !places.length ? (
            <div className="mp-empty">
              <b>Todavía no hay lugares ubicados</b>
              <p>Van a aparecer acá cuando se cargue dónde quedan.</p>
            </div>
          ) : (
            <div className="mp-empty">
              <b>No encontramos nada así</b>
              <p>Probá con otra palabra{active.length ? ' o quitá los filtros' : ''}.</p>
              {filtered ? (
                <button
                  type="button"
                  className="nt-btn nt-btn--ink"
                  onClick={() => {
                    setQuery('')
                    setLayers([])
                  }}
                >
                  Ver todos los lugares
                </button>
              ) : null}
            </div>
          )}
        </div>
      </div>

      <div className="mp-stage" role="region" aria-label="Mapa">
        <MapCanvas
          places={pins}
          colorOf={colorOf}
          iconOf={iconOf}
          selected={selected}
          hovered={hovered}
          results={results}
          user={user}
          embed={embed}
          padding={padding}
          onSelect={select}
        />
        {selected ? (
          <PlaceCard
            key={selected.slug}
            cardRef={card}
            place={selected}
            category={bySlug.get(selected.categorySlug)}
            km={user ? haversineKm(user.lat, user.lng, selected.lat, selected.lng) : undefined}
            onClose={close}
          />
        ) : null}
        {status === 'error' ? (
          <p className="mp-fail">
            No pudimos cargar los lugares.{' '}
            <button type="button" onClick={onRetry}>
              Reintentar
            </button>
          </p>
        ) : ready && !places.length ? (
          <p className="mp-fail">Todavía no hay lugares ubicados en el mapa.</p>
        ) : null}
      </div>

      {embed ? (
        <Link to={`${ROUTES.map}${layerKey ? `?capa=${layerKey}` : ''}`} className="nt-btn nt-btn--ink mp-more">
          Abrir mapa completo <NewsIcon name="arrow" size={17} />
        </Link>
      ) : null}
    </div>
  )
}
