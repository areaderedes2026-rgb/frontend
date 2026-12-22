import { parseArticle } from './articleBlocks.js'
import { slugifyNewsTitle } from './newsUrls.js'

let nextKey = 0
export const newKey = () => `k${(nextKey += 1)}`

/** Para comparar textos sin tildes ni mayúsculas. */
export const fold = (text) =>
  String(text || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim()

export const EMPTY_NEWS = {
  title: '',
  slug: '',
  summary: '',
  body: '',
  categoryId: '',
  tags: [],
  featured: false,
  imageUrl: '',
  coverCaption: '',
  coverCredit: '',
  coverFocal: '',
  gallery: [],
  attachments: [],
  status: 'published',
  publishedAt: '',
  byline: '',
  seoTitle: '',
  seoDescription: '',
  relatedIds: [],
}

/** Fecha ISO al formato de <input type="datetime-local">, en la hora de quien edita. */
export function toLocalInput(value) {
  const d = new Date(value)
  if (!value || Number.isNaN(d.getTime())) return ''
  return new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 16)
}

export function isFuture(localValue) {
  return Boolean(localValue) && new Date(localValue).getTime() > Date.now()
}

/** El "destacado" suelto de las notas viejas pasa al lugar del texto donde ya se veía. */
function bodyWithHighlight(body, highlight) {
  const text = String(highlight || '').trim()
  const chunks = String(body || '').replace(/\r\n?/g, '\n').split(/\n\s*\n/)
  if (!text || parseArticle(body).some((block) => block.type === 'highlight')) return body || ''
  chunks.splice(Math.min(2, chunks.length), 0, text.replace(/\n\s*\n/g, '\n').replace(/^/gm, '> '))
  return chunks.join('\n\n')
}

export function newsFromServer(data) {
  const live = data.status !== 'scheduled' || new Date(data.publishedAt).getTime() <= Date.now()
  const status = data.status === 'draft' ? 'draft' : live ? 'published' : 'scheduled'
  return {
    ...EMPTY_NEWS,
    title: data.title || '',
    slug: data.slug || '',
    summary: data.summary || '',
    body: bodyWithHighlight(data.body, data.highlightText),
    categoryId: data.categoryId ? String(data.categoryId) : '',
    tags: data.tags || [],
    featured: Boolean(data.featured),
    imageUrl: data.imageUrl || '',
    coverCaption: data.coverCaption || '',
    coverCredit: data.coverCredit || '',
    coverFocal: data.coverFocal || '',
    gallery: (data.galleryItems || []).map((item) => ({ ...item, key: newKey() })),
    attachments: (data.attachments || []).map((item) => ({ key: item.id, label: item.label, url: item.url })),
    status,
    // Un borrador sin fecha elegida se publica con la del momento.
    publishedAt: status === 'draft' ? '' : toLocalInput(data.publishedAt),
    byline: data.byline || '',
    seoTitle: data.seoTitle || '',
    seoDescription: data.seoDescription || '',
    relatedIds: (data.relatedIds || []).map(String),
  }
}

/** Lo que se envía al guardar. `base` es la última versión guardada. */
export function newsToPayload(form, base) {
  const { tags, gallery, attachments, publishedAt, status, ...rest } = form
  const payload = {
    ...rest,
    title: form.title.trim(),
    summary: form.summary.trim(),
    slug: slugifyNewsTitle(form.slug || form.title),
    imageUrl: form.imageUrl || null,
    highlightText: '',
    tagIds: tags.map((tag) => Number(tag.id)),
    galleryItems: gallery.map(({ url, caption, credit }) => ({ url, caption, credit })),
    attachments: attachments
      .filter((item) => item.url.trim())
      .map((item) => ({ label: item.label.trim() || 'Documento', url: item.url.trim() })),
    relatedIds: form.relatedIds.map(Number),
    status,
  }
  if (form.categoryId) payload.categoryId = Number(form.categoryId)
  else delete payload.categoryId
  // Solo si cambió: el campo no guarda segundos y tocarlo podría alterar el orden de las notas.
  if (publishedAt && publishedAt !== base?.publishedAt) payload.publishedAt = new Date(publishedAt).toISOString()
  else if (!publishedAt && status !== 'draft') payload.publishedAt = new Date().toISOString()
  return payload
}

/** Lo que falta o conviene completar antes de publicar. */
export function publishChecklist(form) {
  return [
    { id: 'ne-title', label: 'Título', done: Boolean(form.title.trim()), required: true },
    { id: 'ne-summary', label: 'Bajada', done: Boolean(form.summary.trim()), required: true },
    { id: 'ne-body', label: 'Texto', done: Boolean(form.body.trim()), required: true },
    { id: 'ne-category', label: 'Categoría', done: Boolean(form.categoryId), required: true },
    { id: 'ne-photos', label: 'Foto de portada', done: Boolean(form.imageUrl) },
    { id: 'ne-tags', label: 'Etiquetas', done: form.tags.length > 0 },
  ]
}

export function focusField(id) {
  const field = document.getElementById(id)
  field?.scrollIntoView({ block: 'center' })
  field?.focus({ preventScroll: true })
}

/* Copia local de lo que todavía no se guardó, por si se cierra la pestaña o vence la sesión. */
const backupKey = (id) => `news-editor:${id || 'new'}`

export function readBackup(id) {
  try {
    const saved = JSON.parse(localStorage.getItem(backupKey(id)))
    if (!saved?.form) return null
    const gallery = (saved.form.gallery || []).map((item) => ({ ...item, key: newKey() }))
    return { ...saved, form: { ...EMPTY_NEWS, ...saved.form, gallery } }
  } catch {
    return null
  }
}

export function writeBackup(id, form, updatedAt) {
  try {
    localStorage.setItem(backupKey(id), JSON.stringify({ form, updatedAt, at: Date.now() }))
  } catch {
    // Sin espacio o navegación privada: se sigue sin copia.
  }
}

export function clearBackup(id) {
  try {
    localStorage.removeItem(backupKey(id))
  } catch {
    // Nada que limpiar.
  }
}
