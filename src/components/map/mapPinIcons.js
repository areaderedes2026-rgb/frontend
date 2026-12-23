import L from 'leaflet'

const PATHS = {
  home: 'M4.5 11 12 4.5 19.5 11v8h-5v-5H9.5v5h-5v-8Z',
  heart: 'M12 19s-7-4.4-7-9.1A3.9 3.9 0 0 1 12 7.2 3.9 3.9 0 0 1 19 10c0 4.6-7 9-7 9Z',
  school: 'M4 19V9l8-5 8 5v10H4Zm4-3h3v3H8v-3Zm5 0h3v3h-3v-3Z',
  sport: 'M12 3.5a8.5 8.5 0 1 0 0 17 8.5 8.5 0 0 0 0-17ZM8 12h8M12 8v8',
  star: 'M12 3.8 14.2 9l5.6.5-4.3 3.7 1.3 5.5L12 16.2 7.2 18.7l1.3-5.5L4.2 9.5 9.8 9 12 3.8Z',
  church: 'M12 3v4l7 4v10H5V11l7-4V3Zm-3 18v-5h6v5',
  shield: 'M12 3 5 6v6c0 5 3.5 8.5 7 10 3.5-1.5 7-5 7-10V6l-7-3Z',
  cone: 'M12 4 4.5 20h15L12 4Z',
}

const cache = new Map()

function pinSvg(color, icon, selected) {
  const d = PATHS[icon] || PATHS.home
  const scale = selected ? 1.15 : 1
  const size = Math.round(40 * scale)
  return `<div style="width:${size}px;height:${Math.round(size * 1.2)}px;transform-origin:bottom center;${selected ? 'animation:map-pin-bounce .35s cubic-bezier(.22,1,.36,1)' : ''}">
    <svg width="${size}" height="${Math.round(size * 1.2)}" viewBox="0 0 40 48" aria-hidden>
      <path d="M20 46s14-13.2 14-24A14 14 0 1 0 6 22c0 10.8 14 24 14 24Z" fill="${color}" stroke="#fff" stroke-width="3"/>
      <path d="${d}" transform="translate(11.6 13.6) scale(0.7)" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
    </svg>
  </div>`
}

export function getMapPinIcon(color, icon = 'home', selected = false) {
  const key = `${color}:${icon}:${selected ? 1 : 0}`
  if (cache.has(key)) return cache.get(key)
  const scale = selected ? 1.15 : 1
  const w = Math.round(40 * scale)
  const h = Math.round(48 * scale)
  const marker = L.divIcon({
    className: 'map-pin',
    html: pinSvg(color, icon, selected),
    iconSize: [w, h],
    iconAnchor: [w / 2, h - 2],
    popupAnchor: [0, -h + 8],
  })
  cache.set(key, marker)
  return marker
}

export function getClusterIcon(count) {
  return L.divIcon({
    className: 'map-cluster',
    html: `<div style="width:40px;height:40px;border-radius:999px;background:#0B1220;color:#fff;border:3px solid #fff;display:flex;align-items:center;justify-content:center;font:700 13px Inter,sans-serif;box-shadow:0 8px 18px -10px rgba(11,18,32,.55)">${count}</div>`,
    iconSize: [40, 40],
    iconAnchor: [20, 20],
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
