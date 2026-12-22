/** `tone` es la insignia de color (ver nt-lbl en noticias.css). */
export const EVENT_CATEGORIES = [
  { slug: 'tradicion', name: 'Tradición', color: '#F2B33D', tone: 'obras', icon: 'star' },
  { slug: 'musica', name: 'Música', color: '#2F8FE0', tone: 'dep', icon: 'music' },
  { slug: 'cultura', name: 'Cultura', color: '#6A5AE0', tone: 'edu', icon: 'culture' },
  { slug: 'deportes', name: 'Deportes', color: '#1F9D6B', tone: 'social', icon: 'sport' },
  { slug: 'institucional', name: 'Institucional', color: '#0B1B2B', tone: 'inst', icon: 'home' },
  { slug: 'ferias', name: 'Ferias', color: '#E04646', tone: 'salud', icon: 'fair' },
  { slug: 'educacion', name: 'Educación', color: '#D9468F', tone: 'cultura', icon: 'school' },
]

const BY_SLUG = new Map(EVENT_CATEGORIES.map((c) => [c.slug, c]))

export function eventCategoryMeta(event) {
  const base = BY_SLUG.get(event?.categorySlug) || BY_SLUG.get('cultura')
  return { ...base, name: event?.categoryName || base.name }
}
