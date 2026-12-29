import { foldText, haversineKm } from '../data/neighborhoodsContent.js'

const SAME_SPOT_KM = 0.4

const quality = (place) => (place.needsReview ? 0 : 4) + (place.imageUrl ? 2 : 0) + (place.internalPath ? 1 : 0)

/**
 * El mismo lugar puede venir dos veces (de fábrica y cargado, o del mapa y de Turismo). Queda el
 * más completo y recuerda en `aliases` las direcciones del otro, para que sus enlaces sigan andando.
 */
export function uniquePlaces(places) {
  const byName = new Map()
  const out = []
  for (const place of places) {
    const key = foldText(place.name).trim()
    const same = (byName.get(key) || []).find(
      (i) => place.needsReview || out[i].needsReview || haversineKm(place.lat, place.lng, out[i].lat, out[i].lng) < SAME_SPOT_KM,
    )
    if (same === undefined) {
      byName.set(key, [...(byName.get(key) || []), out.length])
      out.push(place)
      continue
    }
    const [best, other] = quality(place) > quality(out[same]) ? [place, out[same]] : [out[same], place]
    out[same] = { ...best, aliases: [...(best.aliases || []), other.slug, ...(other.aliases || [])] }
  }
  return out
}

/** Lugares del mapa ordenados por distancia, sin repetidos. */
export function placesAround(places, origin) {
  return uniquePlaces(places.filter((place) => place.isVisible !== false && Number(place.lat) && Number(place.lng)))
    .map((place) => ({ ...place, km: haversineKm(origin.lat, origin.lng, place.lat, place.lng) }))
    .sort((a, b) => a.km - b.km)
}
