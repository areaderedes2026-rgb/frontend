export const NEWS_CATEGORY_ORDER = [
  'Obras',
  'Social',
  'Salud',
  'Educación',
  'Cultura',
  'Deportes',
  'Institucional',
  'Atención',
]

export const NEWS_CATEGORY_STYLES = {
  obras: { badge: 'bg-city-sun text-city-ink', label: 'Obras' },
  'obras publicas': { badge: 'bg-city-sun text-city-ink', label: 'Obras' },
  social: { badge: 'bg-city-ok-soft text-city-ok', label: 'Social' },
  salud: { badge: 'bg-city-alert-soft text-city-alert', label: 'Salud' },
  educacion: { badge: 'bg-[#ECE9FD] text-[#6A5AE0]', label: 'Educación' },
  educación: { badge: 'bg-[#ECE9FD] text-[#6A5AE0]', label: 'Educación' },
  cultura: { badge: 'bg-[#F3E8D6] text-[#8A5A18]', label: 'Cultura' },
  atencion: { badge: 'bg-city-blue-soft text-city-blue', label: 'Atención' },
  atención: { badge: 'bg-city-blue-soft text-city-blue', label: 'Atención' },
  operativos: { badge: 'bg-city-blue-soft text-city-blue', label: 'Operativos' },
  institucional: { badge: 'bg-[#EEF0EA] text-city-muted', label: 'Institucional' },
  deportes: { badge: 'bg-city-blue-soft text-city-blue', label: 'Deportes' },
  'medio ambiente': { badge: 'bg-city-ok-soft text-city-ok', label: 'Medio ambiente' },
}

export function foldCategory(value) {
  return String(value || '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .trim()
}

export function categoryStyle(name) {
  const key = foldCategory(name)
  return NEWS_CATEGORY_STYLES[key] || { badge: 'bg-[#EEF0EA] text-city-muted', label: name || 'General' }
}

export function sortCategoryNames(names) {
  return [...names].sort((a, b) => {
    const ia = NEWS_CATEGORY_ORDER.findIndex((n) => foldCategory(n) === foldCategory(a))
    const ib = NEWS_CATEGORY_ORDER.findIndex((n) => foldCategory(n) === foldCategory(b))
    const sa = ia === -1 ? 99 : ia
    const sb = ib === -1 ? 99 : ib
    if (sa !== sb) return sa - sb
    return String(a).localeCompare(String(b), 'es')
  })
}
