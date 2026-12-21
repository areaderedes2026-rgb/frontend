import { useEffect, useMemo, useState } from 'react'
import { createPortal } from 'react-dom'
import 'leaflet/dist/leaflet.css'
import { MapContainer, Marker, TileLayer, useMap } from 'react-leaflet'
import { Link } from 'react-router-dom'
import { MAP_TILES } from '../../data/mapCatalog.js'
import { haversineKm } from '../../data/neighborhoodsContent.js'
import { workStatusMeta } from '../../data/worksCatalog.js'
import { LayerChips } from './LayerChips.jsx'
import { LayerToggleList } from './LayerToggleList.jsx'
import { MapSearch } from './MapSearch.jsx'
import { NearMeButton } from './NearMeButton.jsx'
import { PlaceCard } from './PlaceCard.jsx'
import { getClusterIcon, getMapPinIcon, getUserDotIcon } from './mapPinIcons.js'

function prefersReduced() {
  return typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches
}

function FlyTo({ target, zoom }) {
  const map = useMap()
  useEffect(() => {
    if (!target) return
    const reduced = prefersReduced()
    map.flyTo([target.lat, target.lng], zoom || 16, {
      animate: !reduced,
      duration: reduced ? 0 : 0.8,
    })
  }, [map, target, zoom])
  return null
}

function ResizeMap() {
  const map = useMap()
  useEffect(() => {
    const t = window.setTimeout(() => map.invalidateSize(), 120)
    return () => window.clearTimeout(t)
  }, [map])
  return null
}

function ZoomButtons() {
  const map = useMap()
  return createPortal(
    <div className="absolute bottom-4 right-4 z-[400] hidden flex-col overflow-hidden rounded-2xl bg-white shadow-city-card min-[1200px]:flex">
      <button type="button" className="flex h-11 w-11 items-center justify-center text-lg font-bold" onClick={() => map.zoomIn()} aria-label="Acercar">
        +
      </button>
      <button type="button" className="flex h-11 w-11 items-center justify-center border-t border-city-border text-lg font-bold" onClick={() => map.zoomOut()} aria-label="Alejar">
        -
      </button>
    </div>,
    map.getContainer(),
  )
}

function ClusterMarker({ cluster, zoom }) {
  const map = useMap()
  return (
    <Marker
      position={[cluster.lat, cluster.lng]}
      icon={getClusterIcon(cluster.count)}
      eventHandlers={{
        click: () => map.flyTo([cluster.lat, cluster.lng], zoom + 2),
      }}
    />
  )
}

function ZoomSync({ onZoom }) {
  const map = useMap()
  useEffect(() => {
    const run = () => onZoom(map.getZoom())
    map.on('zoomend', run)
    return () => map.off('zoomend', run)
  }, [map, onZoom])
  return null
}

function TwoFingerHint({ onTwoFingers }) {
  const map = useMap()
  const [hint, setHint] = useState(false)
  useEffect(() => {
    const el = map.getContainer()
    function start(e) {
      if (e.touches?.length >= 2) {
        map.dragging.enable()
        map.touchZoom.enable()
        onTwoFingers?.(true)
        setHint(false)
      } else if (e.touches?.length === 1) {
        map.dragging.disable()
        setHint(true)
      }
    }
    function end() {
      setHint(false)
    }
    if (typeof window !== 'undefined' && !window.matchMedia('(min-width: 768px)').matches) {
      map.dragging.disable()
    }
    el.addEventListener('touchstart', start, { passive: true })
    el.addEventListener('touchend', end)
    return () => {
      el.removeEventListener('touchstart', start)
      el.removeEventListener('touchend', end)
    }
  }, [map, onTwoFingers])
  if (!hint) return null
  return createPortal(
    <div className="pointer-events-none absolute bottom-16 left-1/2 z-[500] -translate-x-1/2 rounded-full bg-city-ink/90 px-3 py-1.5 text-xs font-semibold text-white min-[768px]:hidden">
      Usá dos dedos para mover el mapa
    </div>,
    map.getContainer(),
  )
}

function clusterPlaces(places, zoom) {
  if (zoom >= 14 || places.length < 8) return { singles: places, clusters: [] }
  const cell = 0.012
  const buckets = new Map()
  for (const p of places) {
    const key = `${Math.round(p.lat / cell)}:${Math.round(p.lng / cell)}`
    const arr = buckets.get(key) || []
    arr.push(p)
    buckets.set(key, arr)
  }
  const singles = []
  const clusters = []
  for (const arr of buckets.values()) {
    if (arr.length === 1) singles.push(arr[0])
    else {
      const lat = arr.reduce((s, p) => s + p.lat, 0) / arr.length
      const lng = arr.reduce((s, p) => s + p.lng, 0) / arr.length
      clusters.push({ lat, lng, count: arr.length, items: arr })
    }
  }
  return { singles, clusters }
}

function foldLabel(value) {
  return String(value || '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
}

function nextEventForPlace(events, place) {
  const slug = place?.slug
  const name = foldLabel(place?.name)
  return (
    (events || []).find((e) => e.mapPlaceSlug && e.mapPlaceSlug === slug) ||
    (events || []).find((e) => name && foldLabel(e.place) === name) ||
    null
  )
}

export function InteractiveMap({
  places = [],
  categories = [],
  works = [],
  events = [],
  variant = 'embed',
  initialSlug,
  initialLayer,
}) {
  const catList = useMemo(() => {
    const obras = {
      slug: 'obras',
      name: 'Obras',
      icon: 'cone',
      color: '#F2B33D',
      soft: '#FBF3DE',
    }
    return works.length ? [...categories, obras] : categories
  }, [categories, works.length])

  const [activeLayers, setActiveLayers] = useState(() => {
    const set = new Set(catList.map((c) => c.slug))
    if (initialLayer) return new Set([initialLayer])
    return set
  })
  const [selected, setSelected] = useState(null)
  const [userPos, setUserPos] = useState(null)
  const [geoDenied, setGeoDenied] = useState(false)
  const [geoLoading, setGeoLoading] = useState(false)
  const [zoom, setZoom] = useState(14)
  const reduced = prefersReduced()

  useEffect(() => {
    if (!catList.length) return
    setActiveLayers((prev) => {
      if (prev.size) return prev
      return new Set(catList.map((c) => c.slug))
    })
  }, [catList])

  const workPlaces = useMemo(
    () =>
      (works || [])
        .filter((w) => w.lat != null && w.lng != null && w.isVisible !== false)
        .map((w) => ({
          ...w,
          name: w.title,
          categorySlug: 'obras',
          kind: 'work',
          icon: 'cone',
        })),
    [works],
  )

  const allPlaces = useMemo(
    () =>
      [...places, ...workPlaces].map((p) => ({
        ...p,
        nextEvent: nextEventForPlace(events, p),
      })),
    [places, workPlaces, events],
  )

  const visible = useMemo(
    () => allPlaces.filter((p) => activeLayers.has(p.categorySlug || p.category)),
    [allPlaces, activeLayers],
  )

  const counts = useMemo(() => {
    const out = {}
    for (const p of allPlaces) {
      const k = p.categorySlug || p.category
      out[k] = (out[k] || 0) + 1
    }
    return out
  }, [allPlaces])

  useEffect(() => {
    if (!initialSlug) return
    const hit = allPlaces.find((p) => p.slug === initialSlug)
    if (hit) setSelected(hit)
  }, [allPlaces, initialSlug])

  const { singles, clusters } = useMemo(() => clusterPlaces(visible, zoom), [visible, zoom])

  function toggle(slug) {
    setActiveLayers((prev) => {
      const next = new Set(prev)
      if (next.has(slug)) next.delete(slug)
      else next.add(slug)
      return next
    })
  }

  function nearMe() {
    if (!navigator.geolocation || geoDenied) return
    setGeoLoading(true)
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setUserPos({ lat: pos.coords.latitude, lng: pos.coords.longitude })
        setGeoLoading(false)
      },
      () => {
        setGeoDenied(true)
        setGeoLoading(false)
      },
      { enableHighAccuracy: true, timeout: 8000 },
    )
  }

  async function sharePlace(place) {
    const url = `${window.location.origin}/mapa?lugar=${encodeURIComponent(place.slug)}`
    if (navigator.share) {
      await navigator.share({ title: place.name, url }).catch(() => {})
      return
    }
    await navigator.clipboard.writeText(url)
  }

  const catBySlug = useMemo(() => {
    const m = new Map(catList.map((c) => [c.slug, c]))
    return m
  }, [catList])

  const sortedForList = useMemo(() => {
    if (!userPos) return visible
    return [...visible].sort(
      (a, b) => haversineKm(userPos.lat, userPos.lng, a.lat, a.lng) - haversineKm(userPos.lat, userPos.lng, b.lat, b.lng),
    )
  }, [visible, userPos])

  const isFull = variant === 'full'
  const isEmbed = variant === 'embed'

  const searchRow = (
    <div className="pointer-events-auto flex gap-2">
      <MapSearch
        compact
        placeholder={isEmbed ? 'Buscar un lugar…' : 'Buscar un lugar, calle o servicio...'}
        places={sortedForList}
        onSelect={setSelected}
      />
      <NearMeButton onClick={nearMe} denied={geoDenied} loading={geoLoading} />
    </div>
  )

  const mapBlock = (
    <div className={`relative overflow-hidden bg-[#E8EEE8] ${isEmbed ? 'h-[min(70svh,560px)] min-[768px]:h-[560px] min-[1200px]:h-[620px] rounded-[24px] min-[1200px]:rounded-[28px]' : 'h-[100svh]'}`}>
      <MapContainer
        center={[-26.2312, -65.2818]}
        zoom={14}
        className="z-0 h-full w-full"
        zoomControl={false}
        scrollWheelZoom={!isEmbed}
        attributionControl
      >
        <TileLayer url={MAP_TILES.url} attribution={MAP_TILES.attribution} maxZoom={MAP_TILES.maxZoom} />
        <ResizeMap />
        <ZoomSync onZoom={setZoom} />
        <ZoomButtons />
        <FlyTo target={selected || userPos} zoom={selected ? 16 : 15} />
        {isEmbed ? <TwoFingerHint /> : null}
        {singles.map((place) => {
          const cat = catBySlug.get(place.categorySlug)
          const color =
            place.kind === 'work' ? workStatusMeta(place.status).pin : cat?.color || '#0B1220'
          const icon = place.kind === 'work' ? 'cone' : cat?.icon || 'home'
          const selectedPin = selected && (selected.slug === place.slug || selected.id === place.id)
          return (
            <Marker
              key={place.slug || place.id}
              position={[place.lat, place.lng]}
              icon={getMapPinIcon(color, icon, selectedPin)}
              zIndexOffset={selectedPin ? 1000 : 0}
              eventHandlers={{ click: () => setSelected(place) }}
              opacity={reduced ? 1 : 1}
            />
          )
        })}
        {clusters.map((c, i) => (
          <ClusterMarker key={`c-${i}`} cluster={c} zoom={zoom} />
        ))}
        {userPos ? <Marker position={[userPos.lat, userPos.lng]} icon={getUserDotIcon()} /> : null}
      </MapContainer>

      <div className="pointer-events-none absolute inset-x-3 top-3 z-[400] min-[768px]:inset-x-4">
        {searchRow}
      </div>

      {selected && isEmbed ? (
        <>
          <div className="absolute bottom-4 left-4 z-[450] hidden min-[1200px]:block">
            <PlaceCard
              place={selected}
              category={catBySlug.get(selected.categorySlug)}
              km={userPos ? haversineKm(userPos.lat, userPos.lng, selected.lat, selected.lng) : null}
              onClose={() => setSelected(null)}
              onShare={() => sharePlace(selected)}
            />
          </div>
          <div className="absolute inset-x-3 bottom-3 z-[450] min-[1200px]:hidden">
            <PlaceCard
              variant="sheet"
              place={selected}
              category={catBySlug.get(selected.categorySlug)}
              km={userPos ? haversineKm(userPos.lat, userPos.lng, selected.lat, selected.lng) : null}
              onClose={() => setSelected(null)}
            />
          </div>
        </>
      ) : null}

    </div>
  )

  if (isFull) {
    return (
      <div className="relative">
        {mapBlock}
        <aside className="absolute bottom-0 left-0 top-0 z-[420] hidden w-[360px] overflow-y-auto bg-white/95 p-5 backdrop-blur min-[1200px]:block">
          <p className="text-sm font-bold">Lugares visibles · {visible.length}</p>
          <ul className="mt-3 space-y-1">
            {sortedForList.map((p) => (
              <li key={p.slug}>
                <button
                  type="button"
                  className="flex min-h-11 w-full rounded-xl px-3 text-left text-sm font-semibold hover:bg-[#F6F6F3]"
                  onMouseEnter={() => setSelected(p)}
                  onClick={() => setSelected(p)}
                >
                  {p.name}
                </button>
              </li>
            ))}
          </ul>
        </aside>
        {selected ? (
          <div className="absolute bottom-4 left-[380px] z-[450] hidden min-[1200px]:block">
            <PlaceCard
              place={selected}
              category={catBySlug.get(selected.categorySlug)}
              km={userPos ? haversineKm(userPos.lat, userPos.lng, selected.lat, selected.lng) : null}
              onClose={() => setSelected(null)}
              onShare={() => sharePlace(selected)}
            />
          </div>
        ) : null}
        <div className="absolute inset-x-0 bottom-0 z-[430] min-[1200px]:hidden">
          {selected ? (
            <div className="p-3">
              <PlaceCard variant="sheet" place={selected} category={catBySlug.get(selected.categorySlug)} />
            </div>
          ) : (
            <div className="max-h-[40svh] overflow-y-auto rounded-t-3xl bg-white p-4">
              <p className="mb-2 text-sm font-bold">Lugares · {visible.length}</p>
              {sortedForList.slice(0, 12).map((p) => (
                <button key={p.slug} type="button" className="flex min-h-11 w-full text-left text-sm font-semibold" onClick={() => setSelected(p)}>
                  {p.name}
                </button>
              ))}
            </div>
          )}
        </div>
      </div>
    )
  }

  return (
    <div className="min-[1200px]:grid min-[1200px]:grid-cols-[360px_1fr] min-[1200px]:gap-[18px]">
      <div className="mb-4 min-[1200px]:hidden">
        <LayerChips categories={catList} active={activeLayers} onToggle={toggle} />
      </div>
      <div className="hidden rounded-[28px] bg-white p-[26px] shadow-city-card min-[1200px]:flex min-[1200px]:h-[620px] min-[1200px]:flex-col">
        <div className="flex items-baseline justify-between">
          <h3 className="text-lg font-bold">Capas</h3>
          <p className="text-sm text-city-muted">{allPlaces.length} lugares en el mapa</p>
        </div>
        <div className="mt-4 min-h-0 flex-1 overflow-y-auto">
          <LayerToggleList categories={catList} counts={counts} active={activeLayers} onToggle={toggle} />
        </div>
        <Link
          to="/mapa"
          className="mt-4 inline-flex h-12 items-center justify-center rounded-full bg-city-ink text-sm font-semibold text-white"
        >
          Abrir mapa completo
        </Link>
      </div>
      {mapBlock}
      <div className="mt-4 min-[1200px]:hidden">
        <Link
          to="/mapa"
          className="inline-flex h-12 w-full items-center justify-center rounded-full bg-city-ink text-sm font-semibold text-white"
        >
          Abrir mapa completo →
        </Link>
      </div>
    </div>
  )
}
