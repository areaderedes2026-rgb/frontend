import { MAP_PLACES_SEED } from '../data/mapCatalog.js'
import { foldText, haversineKm } from '../data/neighborhoodsContent.js'

const SEED = new Map(MAP_PLACES_SEED.map((place) => [place.slug, place]))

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
