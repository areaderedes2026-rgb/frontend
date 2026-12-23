import { MAP_PLACES_SEED } from '../data/mapCatalog.js'
import { foldText, haversineKm } from '../data/neighborhoodsContent.js'

const SEED = new Map(MAP_PLACES_SEED.map((place) => [place.slug, place]))
const DAILY = ['salud', 'educacion', 'seguridad', 'deportes', 'turismo']
const SHOWN = 5

/** Los puntos de fábrica se ubicaron a ojo: si hay otro con el mismo nombre, vale el otro. */
function isRough(place) {
  const seed = SEED.get(place.slug)
  return Boolean(seed) && Number(place.lat) === seed.lat && Number(place.lng) === seed.lng
}

/** Lugares del mapa ordenados por distancia, sin repetidos. */
export function placesAround(places, origin) {
  const byName = new Map()
  for (const place of places) {
    if (place.isVisible === false || !Number(place.lat) || !Number(place.lng)) continue
    const key = foldText(place.name).trim()
    const other = byName.get(key)
    if (!other || (isRough(other) && !isRough(place))) byName.set(key, place)
  }
  return [...byName.values()]
    .map((place) => ({ ...place, km: haversineKm(origin.lat, origin.lng, place.lat, place.lng) }))
    .sort((a, b) => a.km - b.km)
}

/** Con categoría, los más cercanos; sin ella, el más cercano de cada tipo de uso diario. */
export function pickNearest(around, category) {
  if (category) return around.filter((place) => place.categorySlug === category).slice(0, SHOWN)
  return DAILY.map((slug) => around.find((place) => place.categorySlug === slug))
    .filter(Boolean)
    .sort((a, b) => a.km - b.km)
}

const SCALES = [0.5, 1, 2, 5, 10, 20, 50]

export function radarScale(shown) {
  const far = Math.max(0, ...shown.map((place) => place.km))
  return SCALES.find((km) => km >= far) || SCALES.at(-1)
}

const HALF = 42 // mitad del radar, en % de su ancho
const GAP = 9.5 // separación mínima entre números
/** El centro y el nombre del barrio, que va debajo: ningún número los pisa. */
const TAKEN = [[0, 0], [0, 6], [-8, 6], [8, 6]].map(([x, y]) => ({ x, y, fixed: true }))

/** Posición en el radar (norte arriba), en % del ancho desde el centro. */
function project(place, origin, scale) {
  const north = haversineKm(origin.lat, origin.lng, place.lat, origin.lng) * Math.sign(place.lat - origin.lat)
  const east = haversineKm(origin.lat, origin.lng, origin.lat, place.lng) * Math.sign(place.lng - origin.lng)
  return { x: (east / scale) * HALF, y: (-north / scale) * HALF }
}

/** Todos los puntos del radar. Los numerados se separan entre sí para que ninguno quede tapado. */
export function radarPoints(around, shown, origin, scale) {
  const nodes = shown.map((place) => project(place, origin, scale))
  for (let round = 0; round < 60; round += 1) {
    nodes.forEach((a, i) => {
      for (const b of [...TAKEN, ...nodes.slice(i + 1)]) {
        const dx = a.x - b.x || 0.01 * (i + 1)
        const dy = a.y - b.y || -0.02
        const d = Math.hypot(dx, dy)
        if (d >= GAP) continue
        const push = (GAP - d) / (b.fixed ? 1 : 2) / d
        a.x += dx * push
        a.y += dy * push
        if (!b.fixed) {
          b.x -= dx * push
          b.y -= dy * push
        }
      }
    })
  }
  return around.map((place) => {
    const index = shown.indexOf(place)
    const point = index < 0 ? project(place, origin, scale) : nodes[index]
    return { place, number: index + 1, ...point, out: index < 0 && place.km > scale }
  })
}
