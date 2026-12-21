import { workStatusMeta } from './worksCatalog.js'

/** Capa lista para el mapa municipal: pines por estado. */
export function worksToMapPoints(works = []) {
  return (works || [])
    .filter((w) => w.lat != null && w.lng != null)
    .map((w) => ({
      id: `obra-${w.slug || w.id}`,
      layer: 'obras',
      title: w.title,
      subtitle: workStatusMeta(w.status).label,
      lat: w.lat,
      lng: w.lng,
      status: w.status,
      pinColor: workStatusMeta(w.status).pin,
      path: `/obras/${w.slug}`,
    }))
}
