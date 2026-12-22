export function slugifyNewsTitle(title) {
  return (
    String(title || '')
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '')
      .slice(0, 80) || 'noticia'
  )
}

export function newsListPath(params = {}) {
  const search = new URLSearchParams()
  if (params.q) search.set('q', params.q)
  if (params.cat) search.set('cat', params.cat)
  if (params.mes) search.set('mes', params.mes)
  if (params.orden && params.orden !== 'recientes') search.set('orden', params.orden)
  if (params.vista && params.vista !== 'grilla') search.set('vista', params.vista)
  if (params.p && Number(params.p) > 1) search.set('p', String(params.p))
  const qs = search.toString()
  return qs ? `/noticias?${qs}` : '/noticias'
}

export function newsDetailPath(news) {
  if (!news) return '/noticias'
  const id = news.id ?? news
  const slug = news.slug || slugifyNewsTitle(news.title)
  return `/noticias/${id}-${slug}`
}

export function parseNewsIdSlug(param) {
  const raw = decodeURIComponent(String(param || '').trim())
  const match = raw.match(/^(\d+)(?:-(.*))?$/)
  if (!match) return { id: raw, slug: '' }
  return { id: match[1], slug: match[2] || '' }
}

export function readingTimeMinutes(...parts) {
  const text = parts.map((p) => String(p || '')).join(' ')
  const words = text.trim().split(/\s+/).filter(Boolean).length
  return Math.max(1, Math.round(words / 200))
}
