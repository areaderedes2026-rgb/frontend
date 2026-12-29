import { useEffect, useMemo, useRef, useState } from 'react'
import 'leaflet/dist/leaflet.css'
import { MapContainer, Marker, TileLayer, useMap, useMapEvents } from 'react-leaflet'
import { MAP_CENTER, MAP_TILES, MAP_ZOOM } from '../../data/mapCatalog.js'
import { NewsIcon } from '../news/NewsIcon.jsx'
import { getClusterIcon, getMapPinIcon, getUserDotIcon } from './mapPinIcons.js'

const HOME = [MAP_CENTER.lat, MAP_CENTER.lng]
const CLOSE_ZOOM = 17
const CLUSTER_PX = 48
const INK = '#0B1B2B'

const still = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches
const oneFinger = () => window.matchMedia('(pointer: coarse)').matches
const at = (place) => [Number(place.lat), Number(place.lng)]

/** Junta los marcadores que se taparían entre sí. De cerca se ven todos. */
function group(map, places, zoom) {
  if (zoom >= CLOSE_ZOOM) return places.map((place) => ({ items: [place] }))
  let groups = places.map((place) => ({ point: map.project(at(place), zoom), items: [place] }))
  // Al juntarse, un grupo cambia de centro y puede tapar a otro: se repite hasta que no quede ninguno.
  for (let before = Infinity; groups.length < before; ) {
    before = groups.length
    const merged = []
    for (const next of groups) {
      const near = merged.find((g) => g.point.distanceTo(next.point) < CLUSTER_PX)
      if (near) {
        const total = near.items.length + next.items.length
        near.point = near.point.multiplyBy(near.items.length / total).add(next.point.multiplyBy(next.items.length / total))
        near.items = near.items.concat(next.items)
      } else merged.push(next)
    }
    groups = merged
  }
  return groups
}

function Markers({ places, colorOf, iconOf, selected, hovered, onSelect }) {
  const map = useMap()
  const [zoom, setZoom] = useState(() => map.getZoom())
  useMapEvents({ zoomend: () => setZoom(map.getZoom()) })

  const groups = useMemo(() => group(map, places.filter((place) => place !== selected), zoom), [map, places, selected, zoom])

  const pin = (place, state) => (
    <Marker
      key={place.slug}
      position={at(place)}
      icon={getMapPinIcon(colorOf(place), iconOf(place), state)}
      title={place.name}
      // La lista de al lado ya ofrece los mismos lugares con el teclado.
      keyboard={false}
      zIndexOffset={state ? 1000 : 0}
      eventHandlers={{ click: () => onSelect(place) }}
    />
  )

  return (
    <>
      {groups.map(({ items }) => {
        if (items.length === 1) return pin(items[0], items[0].slug === hovered ? 'hover' : '')
        const colors = new Set(items.map(colorOf))
        const lat = items.reduce((sum, place) => sum + Number(place.lat), 0) / items.length
        const lng = items.reduce((sum, place) => sum + Number(place.lng), 0) / items.length
        return (
          <Marker
            key={`${items[0].slug}+${items.length}`}
            position={[lat, lng]}
            icon={getClusterIcon(items.length, colors.size === 1 ? [...colors][0] : INK)}
            title={`${items.length} lugares: acercar`}
            keyboard={false}
            eventHandlers={{
              click: () => {
                const target = Math.max(map.getBoundsZoom(items.map(at), false, [60, 60]), zoom + 1)
                map.setView([lat, lng], Math.min(target, 18), { animate: !still() })
              },
            }}
          />
        )
      })}
      {selected ? pin(selected, 'on') : null}
    </>
  )
}

/** Mueve el mapa: al lugar elegido, a los resultados o a la ubicación del vecino. */
function Camera({ selected, results, user, padding }) {
  const map = useMap()
  const moved = useRef(false)
  const chosen = useRef(selected)

  useEffect(() => {
    chosen.current = selected
    if (!selected) return
    moved.current = true
    const zoom = Math.max(map.getZoom(), 16)
    const { top, left, bottom } = padding(true)
    // La ficha tapa una parte: el lugar queda centrado en lo que se ve.
    const center = map.unproject(map.project(at(selected), zoom).add([-left / 2, (bottom - top) / 2]), zoom)
    if (still()) map.setView(center, zoom, { animate: false })
    else map.flyTo(center, zoom, { duration: 0.7 })
  }, [map, selected, padding])

  useEffect(() => {
    // Con una ficha abierta manda el lugar elegido.
    if (chosen.current || results?.length === 0) return
    if (!results) {
      // Se quitaron los filtros: vuelve a la vista general.
      if (moved.current) map.setView(HOME, MAP_ZOOM, { animate: !still() })
      return
    }
    moved.current = true
    const { top, left, bottom } = padding(false)
    map.fitBounds(results.map(at), {
      paddingTopLeft: [left + 40, top + 50],
      paddingBottomRight: [40, bottom + 30],
      maxZoom: 16,
      animate: !still(),
    })
  }, [map, results, padding])

  useEffect(() => {
    if (!user) return
    moved.current = true
    map.setView([user.lat, user.lng], 15, { animate: !still() })
  }, [map, user])

  return null
}

function Gestures({ embed, onHint }) {
  const map = useMap()

  useEffect(() => {
    const observer = new ResizeObserver(() => map.invalidateSize({ animate: false }))
    observer.observe(map.getContainer())
    return () => observer.disconnect()
  }, [map])

  // Dentro de una página, un dedo sigue bajando la página y la rueda también, hasta que se use el mapa.
  useEffect(() => {
    if (!embed) return undefined
    const el = map.getContainer()
    let timer
    const onTouch = (event) => {
      if (event.touches.length !== 1 || map.dragging.enabled()) return onHint(false)
      onHint(true)
      window.clearTimeout(timer)
      timer = window.setTimeout(() => onHint(false), 1400)
      return undefined
    }
    const wheelOn = () => map.scrollWheelZoom.enable()
    const wheelOff = () => map.scrollWheelZoom.disable()
    map.on('mousedown', wheelOn)
    el.addEventListener('mouseleave', wheelOff)
    el.addEventListener('touchmove', onTouch, { passive: true })
    return () => {
      window.clearTimeout(timer)
      map.off('mousedown', wheelOn)
      el.removeEventListener('mouseleave', wheelOff)
      el.removeEventListener('touchmove', onTouch)
    }
  }, [map, embed, onHint])

  return null
}

/** Solo el mapa: marcadores, grupos, movimiento y gestos. */
export function MapCanvas({
  places,
  colorOf,
  iconOf,
  selected = null,
  hovered = '',
  results = null,
  user = null,
  embed = false,
  padding,
  onSelect,
}) {
  const [map, setMap] = useState(null)
  const [hint, setHint] = useState(false)

  return (
    <>
      <MapContainer
        ref={setMap}
        center={HOME}
        zoom={MAP_ZOOM}
        minZoom={9}
        className="mp-map"
        zoomControl={false}
        scrollWheelZoom={!embed}
        dragging={!(embed && oneFinger())}
        zoomSnap={0.5}
      >
        <TileLayer url={MAP_TILES.url} attribution={MAP_TILES.attribution} maxZoom={MAP_TILES.maxZoom} />
        <Gestures embed={embed} onHint={setHint} />
        <Camera selected={selected} results={results} user={user} padding={padding || flat} />
        <Markers places={places} colorOf={colorOf} iconOf={iconOf} selected={selected} hovered={hovered} onSelect={onSelect} />
        {user ? <Marker position={[user.lat, user.lng]} icon={getUserDotIcon()} title="Estás acá" keyboard={false} /> : null}
      </MapContainer>
      <div className="mp-zoom">
        <button type="button" aria-label="Acercar" onClick={() => map?.zoomIn()}>
          <NewsIcon name="plus" size={18} />
        </button>
        <button type="button" aria-label="Alejar" onClick={() => map?.zoomOut()}>
          <NewsIcon name="minus" size={18} />
        </button>
      </div>
      <p className="mp-hint" data-on={hint || undefined} aria-hidden>
        Usá dos dedos para mover el mapa
      </p>
    </>
  )
}

const flat = () => ({ top: 0, left: 0, bottom: 0 })
