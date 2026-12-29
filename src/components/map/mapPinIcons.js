import L from 'leaflet'
import { mapIconPath } from '../../data/mapIcons.js'

const cache = new Map()

/** Marcador de un lugar. `state`: '' | 'hover' | 'on'. */
export function getMapPinIcon(color, icon = 'home', state = '') {
  const key = `${color}:${icon}:${state}`
  if (cache.has(key)) return cache.get(key)
  const marker = L.divIcon({
    className: 'map-pin',
    html: `<div class="map-pin__in" data-state="${state}"><svg width="40" height="48" viewBox="0 0 40 48" aria-hidden="true">
      <path d="M20 46s14-13.2 14-24A14 14 0 1 0 6 22c0 10.8 14 24 14 24Z" fill="${color}" stroke="#fff" stroke-width="3"/>
      <path d="${mapIconPath(icon)}" transform="translate(11.6 13.6) scale(0.7)" fill="none" stroke="#fff" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>
    </svg></div>`,
    iconSize: [40, 48],
    iconAnchor: [20, 46],
  })
  cache.set(key, marker)
  return marker
}

/** Varios lugares juntos: dice cuántos hay. */
export function getClusterIcon(count, color) {
  const size = count < 10 ? 42 : count < 30 ? 50 : 58
  return L.divIcon({
    className: 'map-cluster',
    html: `<div class="map-cluster__in" style="--c:${color}">${count}</div>`,
    iconSize: [size, size],
    iconAnchor: [size / 2, size / 2],
  })
}

export function getUserDotIcon() {
  return L.divIcon({
    className: 'map-user-dot',
    html: `<span class="map-user-pulse"></span>`,
    iconSize: [18, 18],
    iconAnchor: [9, 9],
  })
}
