import { VENUE_KINDS, hasSpot } from '../data/tourismCatalog.js'
import { ROUTES } from './constants.js'
import { uniquePlaces } from './nearbyPlaces.js'

export const GUIDE_MAP_CATEGORIES = [
  { slug: 'turismo', name: 'Turismo', icon: 'star', color: '#F2B33D' },
  ...Object.values(VENUE_KINDS).map((kind) => ({ slug: kind.id, name: kind.title, icon: kind.mapIcon, color: kind.color })),
]

const attractionPlace = (item) => ({
  slug: item.slug,
  name: item.name,
  categorySlug: 'turismo',
  description: item.shortDescription,
  address: item.address,
  lat: Number(item.lat),
  lng: Number(item.lng),
  imageUrl: item.imageUrl,
  internalPath: ROUTES.tourismPlaceDetail(encodeURIComponent(item.slug)),
  phone: item.contactPhone,
  whatsapp: item.contactWhatsapp,
})

export const venuePlace = (kind) => (venue) => ({
  slug: `${VENUE_KINDS[kind].slugPrefix}-${venue.id}`,
  name: venue.name,
  categorySlug: kind,
  description: venue.category,
  address: venue.location,
  lat: Number(venue.lat),
  lng: Number(venue.lng),
  imageUrl: venue.imageUrl,
  internalPath: `${VENUE_KINDS[kind].path}#local-${encodeURIComponent(venue.id)}`,
  phone: venue.phone,
  whatsapp: venue.whatsapp,
})

export function mergeGuideMap({ basePlaces = [], baseCategories = [], attractions = [], gastronomy = [], lodging = [] }) {
  const seen = new Set(basePlaces.map((place) => place.slug).filter(Boolean))
  const extra = [
    ...attractions.filter(hasSpot).map(attractionPlace),
    ...gastronomy.filter(hasSpot).map(venuePlace('gastronomia')),
    ...lodging.filter(hasSpot).map(venuePlace('hospedajes')),
  ].filter((place) => {
    if (!place.slug || seen.has(place.slug)) return false
    seen.add(place.slug)
    return true
  })
  return {
    categories: [...baseCategories, ...GUIDE_MAP_CATEGORIES.filter((c) => !baseCategories.some((b) => b.slug === c.slug))],
    places: uniquePlaces([...basePlaces, ...extra].filter(hasSpot)),
  }
}
