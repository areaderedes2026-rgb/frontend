import { foldCategory, NEWS_CATEGORY_ORDER } from './newsCategoryStyles.js'

/** Categorías principales propuestas (una por noticia). No se migran datos hasta confirmación. */
export const PRINCIPAL_CATEGORY_NAMES = [
  'Obras',
  'Social',
  'Salud',
  'Educación',
  'Cultura',
  'Deportes',
  'Institucional',
  'Atención',
]

/** Las que deberían verse en el inicio (máximo 6). El resto va en «Más temas». */
export const HOME_VISIBLE_PRINCIPAL_NAMES = [
  'Obras',
  'Social',
  'Salud',
  'Educación',
  'Cultura',
  'Deportes',
]

const NINETY_DAYS_MS = 90 * 24 * 60 * 60 * 1000

export function isPrincipalCategoryName(name) {
  const key = foldCategory(name)
  return PRINCIPAL_CATEGORY_NAMES.some((n) => foldCategory(n) === key)
}

export function isHomeVisiblePrincipal(name) {
  const key = foldCategory(name)
  return HOME_VISIBLE_PRINCIPAL_NAMES.some((n) => foldCategory(n) === key)
}

export function newsPublishedWithinDays(item, days = 90) {
  const t = new Date(item?.publishedAt || 0).getTime()
  if (!Number.isFinite(t) || t <= 0) return false
  return Date.now() - t <= days * 24 * 60 * 60 * 1000
}

export function hasRecentNews(items, days = 90) {
  return (items || []).some((item) => newsPublishedWithinDays(item, days))
}

export function principalNamesFromNews(news = []) {
  const cutoff = Date.now() - NINETY_DAYS_MS
  const names = new Set()
  for (const item of news) {
    const name = String(item.category || '').trim()
    if (!isPrincipalCategoryName(name)) continue
    const t = new Date(item.publishedAt || 0).getTime()
    if (!Number.isFinite(t) || t < cutoff) continue
    names.add(name)
  }
  return [...names].sort((a, b) => {
    const ia = NEWS_CATEGORY_ORDER.findIndex((n) => foldCategory(n) === foldCategory(a))
    const ib = NEWS_CATEGORY_ORDER.findIndex((n) => foldCategory(n) === foldCategory(b))
    return (ia === -1 ? 99 : ia) - (ib === -1 ? 99 : ib)
  })
}

/**
 * Propuesta de mapeo. No se aplica sola: esperar confirmación.
 * kind: principal | tag | unify
 */
export const CATEGORY_MAPPING_PROPOSAL = [
  { current: 'Obras', action: 'principal', target: 'Obras', home: true, order: 10 },
  { current: 'Obras Públicas', action: 'unify', target: 'Obras', note: 'Unificar en Obras' },
  { current: 'Social', action: 'principal', target: 'Social', home: true, order: 20 },
  { current: 'Sociales', action: 'unify', target: 'Social', note: 'Unificar en Social' },
  { current: 'Salud', action: 'principal', target: 'Salud', home: true, order: 30 },
  { current: 'Educación', action: 'principal', target: 'Educación', home: true, order: 40 },
  { current: 'Educacion', action: 'unify', target: 'Educación' },
  { current: 'Cultura', action: 'principal', target: 'Cultura', home: true, order: 50 },
  { current: 'Deportes', action: 'principal', target: 'Deportes', home: true, order: 60 },
  { current: 'Deporte', action: 'unify', target: 'Deportes' },
  { current: 'Institucional', action: 'principal', target: 'Institucional', home: false, order: 70 },
  { current: 'Atención', action: 'principal', target: 'Atención', home: false, order: 80 },
  { current: 'Atencion', action: 'unify', target: 'Atención' },
  { current: 'Operativos', action: 'tag', target: 'Operativos', principalHint: 'Atención', note: 'Etiqueta Operativos + categoría principal Atención' },
  { current: 'Adultos Mayores', action: 'tag', target: 'Adultos Mayores', principalHint: 'Social' },
  { current: 'ANSES', action: 'tag', target: 'ANSES', principalHint: 'Social' },
  { current: 'Benjamín Paz', action: 'tag', target: 'Benjamín Paz', principalHint: 'Atención' },
  { current: 'Benjamin Paz', action: 'unify', target: 'Benjamín Paz' },
  { current: 'Biblioteca', action: 'tag', target: 'Biblioteca', principalHint: 'Cultura' },
  { current: 'Bomberos', action: 'tag', target: 'Bomberos', principalHint: 'Institucional' },
  { current: 'Clima', action: 'tag', target: 'Clima', principalHint: 'Institucional' },
  { current: 'Fiesta del Caballo', action: 'tag', target: 'Fiesta del Caballo', principalHint: 'Cultura' },
  { current: 'Capacitaciones', action: 'tag', target: 'Capacitaciones', principalHint: 'Educación' },
  { current: 'Capacitacione', action: 'unify', target: 'Capacitaciones' },
  { current: 'Tránsito', action: 'tag', target: 'Tránsito', principalHint: 'Obras' },
  { current: 'Transito', action: 'unify', target: 'Tránsito' },
  { current: 'Día del Niño', action: 'tag', target: 'Día del Niño', principalHint: 'Social' },
  { current: 'Dia del Niño', action: 'unify', target: 'Día del Niño' },
  { current: 'Dia del Nino', action: 'unify', target: 'Día del Niño' },
  { current: 'Medio ambiente', action: 'tag', target: 'Medio ambiente', principalHint: 'Obras' },
  { current: 'Ambiente', action: 'unify', target: 'Medio ambiente' },
  { current: 'Agua', action: 'tag', target: 'Agua', principalHint: 'Obras' },
  { current: 'Cloacas', action: 'tag', target: 'Cloacas', principalHint: 'Obras' },
  { current: 'Alumbrado', action: 'tag', target: 'Alumbrado', principalHint: 'Obras' },
  { current: 'Pavimentación', action: 'tag', target: 'Pavimentación', principalHint: 'Obras' },
  { current: 'Comedor', action: 'tag', target: 'Comedor', principalHint: 'Social' },
  { current: 'Merendero', action: 'tag', target: 'Merendero', principalHint: 'Social' },
  { current: 'Vacunación', action: 'tag', target: 'Vacunación', principalHint: 'Salud' },
  { current: 'Hospital', action: 'tag', target: 'Hospital', principalHint: 'Salud' },
  { current: 'CAPS', action: 'tag', target: 'CAPS', principalHint: 'Salud' },
  { current: 'Escuela', action: 'tag', target: 'Escuela', principalHint: 'Educación' },
  { current: 'Becas', action: 'tag', target: 'Becas', principalHint: 'Educación' },
  { current: 'Concejo', action: 'tag', target: 'Concejo', principalHint: 'Institucional' },
  { current: 'Intendencia', action: 'tag', target: 'Intendencia', principalHint: 'Institucional' },
  { current: 'Homenaje', action: 'tag', target: 'Homenaje', principalHint: 'Institucional' },
  { current: 'Efemérides', action: 'tag', target: 'Efemérides', principalHint: 'Institucional' },
  { current: 'Navidad', action: 'tag', target: 'Navidad', principalHint: 'Cultura' },
  { current: 'Feria', action: 'tag', target: 'Feria', principalHint: 'Cultura' },
  { current: 'Música', action: 'tag', target: 'Música', principalHint: 'Cultura' },
  { current: 'Teatro', action: 'tag', target: 'Teatro', principalHint: 'Cultura' },
  { current: 'Fútbol', action: 'tag', target: 'Fútbol', principalHint: 'Deportes' },
  { current: 'Pádel', action: 'tag', target: 'Pádel', principalHint: 'Deportes' },
  { current: 'Complejo Deportivo', action: 'tag', target: 'Complejo Deportivo', principalHint: 'Deportes' },
  { current: 'Alto El Milagro', action: 'tag', target: 'Alto El Milagro', principalHint: 'Obras' },
  { current: 'Villa Vieja', action: 'tag', target: 'Villa Vieja', principalHint: 'Social' },
  { current: 'Centro', action: 'tag', target: 'Centro', principalHint: 'Institucional' },
  { current: 'San Pedro de Colalao', action: 'tag', target: 'San Pedro de Colalao', principalHint: 'Atención' },
  { current: 'Choromoro', action: 'tag', target: 'Choromoro', principalHint: 'Atención' },
  { current: 'General', action: 'unify', target: 'Institucional', note: 'Solo si no hay mejor categoría' },
]
