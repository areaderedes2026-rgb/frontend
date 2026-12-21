import { gastronomyVenuesToMapPoints } from '../data/gastronomicCatalogContent.js'
import { lodgingVenuesToMapPoints } from '../data/lodgingCatalogContent.js'

export const GUIDE_MAP_CATEGORIES = [
  { slug: 'turismo', name: 'Turismo', icon: 'star', color: '#F2B33D', soft: '#FBF3DE' },
  { slug: 'gastronomia', name: 'Gastronomía', icon: 'star', color: '#E07A2F', soft: '#FDF2DC' },
  { slug: 'hospedajes', name: 'Hospedajes', icon: 'home', color: '#2F8FE0', soft: '#E8F3FC' },
]

export function attractionsToMapPlaces(places = []) {
  return places
    .filter((p) => p && Number.isFinite(Number(p.lat)) && Number.isFinite(Number(p.lng)))
    .map((p) => ({
      slug: p.slug,
      name: p.name,
      categorySlug: 'turismo',
      description: p.shortDescription,
      address: p.address,
      lat: Number(p.lat),
      lng: Number(p.lng),
      imageUrl: p.imageUrl,
      internalPath: `/turismo/atractivos/${encodeURIComponent(p.slug)}`,
      phone: p.contactPhone,
      whatsapp: p.contactWhatsapp,
    }))
}

export function mergeGuideMap({ basePlaces = [], baseCategories = [], attractions = [], gastronomy = [], lodging = [] }) {
  const gastro = gastronomyVenuesToMapPoints(gastronomy, { icon: 'star' }).map((p) => ({
    slug: `gastro-${p.id}`,
    name: p.title,
    categorySlug: 'gastronomia',
    description: p.subtitle,
    address: p.address,
    lat: p.lat,
    lng: p.lng,
    internalPath: `/turismo/gastronomia#local-${encodeURIComponent(p.id)}`,
  }))
  const stays = lodgingVenuesToMapPoints(lodging, { icon: 'home' }).map((p) => ({
    slug: `stay-${p.id}`,
    name: p.title,
    categorySlug: 'hospedajes',
    description: p.subtitle,
    address: p.address,
    lat: p.lat,
    lng: p.lng,
    internalPath: `/turismo/hospedajes#local-${encodeURIComponent(p.id)}`,
  }))
  const extraCats = GUIDE_MAP_CATEGORIES.filter(
    (c) => !baseCategories.some((b) => b.slug === c.slug),
  )
  const seen = new Set((basePlaces || []).map((p) => p.slug).filter(Boolean))
  const extra = [...attractionsToMapPlaces(attractions), ...gastro, ...stays].filter((p) => {
    if (!p.slug || seen.has(p.slug)) return false
    seen.add(p.slug)
    return true
  })
  return {
    categories: [...baseCategories, ...extraCats],
    places: [...basePlaces, ...extra],
  }
}
