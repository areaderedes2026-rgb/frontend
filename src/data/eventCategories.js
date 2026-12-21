export const EVENT_CATEGORIES = [
  { slug: 'tradicion', name: 'Tradición', color: '#F2B33D', soft: '#FDF2DC', icon: 'star', sortOrder: 10 },
  { slug: 'musica', name: 'Música', color: '#2F8FE0', soft: '#E3F0FC', icon: 'music', sortOrder: 20 },
  { slug: 'cultura', name: 'Cultura', color: '#6A5AE0', soft: '#ECE9FD', icon: 'culture', sortOrder: 30 },
  { slug: 'deportes', name: 'Deportes', color: '#1F9D6B', soft: '#DDF3E9', icon: 'sport', sortOrder: 40 },
  { slug: 'institucional', name: 'Institucional', color: '#0B1B2B', soft: '#EEF0EA', icon: 'home', sortOrder: 50 },
  { slug: 'ferias', name: 'Ferias', color: '#E04646', soft: '#FCE6E6', icon: 'fair', sortOrder: 60 },
  { slug: 'educacion', name: 'Educación', color: '#2F8FE0', soft: '#E3F0FC', icon: 'school', sortOrder: 70 },
]

const BY_SLUG = new Map(EVENT_CATEGORIES.map((c) => [c.slug, c]))

export function eventCategoryMeta(slug, extras = {}) {
  const base = BY_SLUG.get(slug) || BY_SLUG.get('cultura')
  return {
    ...base,
    name: extras.categoryName || base.name,
    color: extras.categoryColor || extras.color || base.color,
    icon: extras.categoryIcon || extras.icon || base.icon,
  }
}
