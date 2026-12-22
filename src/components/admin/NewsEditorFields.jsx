import { AdminFormSection } from './AdminFormSection.jsx'
import { NewsImageFields } from './NewsImageFields.jsx'
import { NewsAttachmentsFields } from './NewsAttachmentsFields.jsx'
import { NewsCategoryField } from './NewsCategoryField.jsx'
import { inputClass, labelClass, textareaClass } from '../ui/formStyles.js'
import { newsDetailPath, slugifyNewsTitle } from '../../utils/newsUrls.js'

export function emptyNewsEditor() {
  return {
    title: '',
    slug: '',
    summary: '',
    body: '',
    categoryId: '',
    mockCategoryName: 'General',
    featured: false,
    imageUrl: null,
    galleryUrls: [],
    galleryItems: [],
    attachments: [],
    status: 'published',
    publishedAt: '',
    byline: '',
    coverCaption: '',
    coverCredit: '',
    coverFocal: '',
    highlightText: '',
    seoTitle: '',
    seoDescription: '',
    relatedIds: [],
  }
}

export function newsFromServer(data) {
  const galleryItems = Array.isArray(data.galleryItems) && data.galleryItems.length
    ? data.galleryItems
    : (data.galleryUrls || []).map((url) => ({ url, caption: '', credit: '' }))
  return {
    title: data.title || '',
    slug: data.slug || '',
    summary: data.summary || '',
    body: data.body || '',
    categoryId: data.categoryId ? String(data.categoryId) : '',
    mockCategoryName: data.category || 'General',
    featured: Boolean(data.featured),
    imageUrl: data.imageUrl ?? null,
    galleryUrls: galleryItems.map((g) => g.url),
    galleryItems,
    attachments: data.attachments || [],
    status: data.status || 'published',
    publishedAt: toDatetimeLocal(data.publishedAt),
    byline: data.byline || '',
    coverCaption: data.coverCaption || '',
    coverCredit: data.coverCredit || '',
    coverFocal: data.coverFocal || '',
    highlightText: data.highlightText || '',
    seoTitle: data.seoTitle || '',
    seoDescription: data.seoDescription || '',
    relatedIds: Array.isArray(data.relatedIds) ? data.relatedIds.map(String) : [],
  }
}

export function buildNewsPayload(state, { isApi, extra = {} } = {}) {
  const slug = (state.slug || slugifyNewsTitle(state.title)).trim()
  const payload = {
    title: state.title.trim(),
    summary: state.summary.trim(),
    body: state.body.trim(),
    imageUrl: state.imageUrl,
    galleryUrls: state.galleryUrls,
    galleryItems: state.galleryItems,
    attachments: state.attachments,
    featured: state.featured,
    slug,
    status: state.status,
    byline: state.byline,
    coverCaption: state.coverCaption,
    coverCredit: state.coverCredit,
    coverFocal: state.coverFocal,
    highlightText: state.highlightText,
    seoTitle: state.seoTitle,
    seoDescription: state.seoDescription,
    relatedIds: state.relatedIds.map(Number).filter(Boolean),
    ...extra,
  }
  if (state.publishedAt) {
    payload.publishedAt = new Date(state.publishedAt).toISOString()
    if (state.status === 'scheduled') payload.scheduledAt = payload.publishedAt
  }
  if (isApi) {
    if (state.categoryId) payload.categoryId = Number(state.categoryId)
  } else {
    payload.category = state.mockCategoryName || 'General'
  }
  return payload
}

/** Fecha ISO (UTC) al formato de <input type="datetime-local">, en la hora de quien edita. */
function toDatetimeLocal(value) {
  if (!value) return ''
  const d = new Date(value)
  if (Number.isNaN(d.getTime())) return ''
  const pad = (n) => String(n).padStart(2, '0')
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`
}

export function NewsEditorFields({
  state,
  setField,
  disabled,
  newsList = [],
  currentId,
  onNotify,
  onBusyChange,
}) {
  const previewItem = {
    id: currentId || 'preview',
    slug: state.slug || slugifyNewsTitle(state.title),
    title: state.title || 'Título de la nota',
    summary: state.summary,
  }
  const shareUrl =
    typeof window !== 'undefined'
      ? `${window.location.origin}${newsDetailPath(previewItem)}`
      : newsDetailPath(previewItem)

  return (
    <>
      <div className="flex flex-col gap-6 lg:grid lg:grid-cols-12 lg:items-start lg:gap-8">
        <AdminFormSection
          title="Medios"
          description="Portada, epígrafe, crédito y galería."
          className="order-2 min-w-0 lg:order-1 lg:col-span-5 lg:self-start"
        >
          <div className="lg:sticky lg:top-28">
            <NewsImageFields
              imageUrl={state.imageUrl}
              onImageUrlChange={(v) => setField('imageUrl', v)}
              galleryUrls={state.galleryUrls}
              onGalleryUrlsChange={(v) => setField('galleryUrls', v)}
              galleryItems={state.galleryItems}
              onGalleryItemsChange={(v) => setField('galleryItems', v)}
              coverCaption={state.coverCaption}
              onCoverCaptionChange={(v) => setField('coverCaption', v)}
              coverCredit={state.coverCredit}
              onCoverCreditChange={(v) => setField('coverCredit', v)}
              coverFocal={state.coverFocal}
              onCoverFocalChange={(v) => setField('coverFocal', v)}
              disabled={disabled}
              onNotify={onNotify}
              onBusyChange={onBusyChange}
            />
          </div>
        </AdminFormSection>

        <AdminFormSection
          title="Contenido público"
          description="Título, categoría, firma y textos visibles."
          className="order-1 min-w-0 lg:order-2 lg:col-span-7"
        >
          <label className={labelClass}>
            Título
            <input
              className={inputClass}
              value={state.title}
              onChange={(e) => {
                const title = e.target.value
                setField('title', title)
                if (!state.slug || state.slug === slugifyNewsTitle(state.title)) {
                  setField('slug', slugifyNewsTitle(title))
                }
              }}
              required
              disabled={disabled}
            />
          </label>
          <label className={labelClass}>
            Slug
            <input
              className={inputClass}
              value={state.slug}
              onChange={(e) => setField('slug', e.target.value)}
              disabled={disabled}
            />
          </label>
          <NewsCategoryField
            value={state.categoryId}
            onChange={(v) => setField('categoryId', v)}
            disabled={disabled}
            onMockCategoryName={(v) => setField('mockCategoryName', v)}
          />
          <label className={labelClass}>
            Firma
            <input
              className={inputClass}
              value={state.byline}
              onChange={(e) => setField('byline', e.target.value)}
              disabled={disabled}
              placeholder="Municipalidad de Trancas"
            />
          </label>
          <div className="grid gap-3 sm:grid-cols-2">
            <label className={labelClass}>
              Estado
              <select
                className={inputClass}
                value={state.status}
                onChange={(e) => setField('status', e.target.value)}
                disabled={disabled}
              >
                <option value="draft">Borrador</option>
                <option value="scheduled">Programada</option>
                <option value="published">Publicada</option>
              </select>
            </label>
            <label className={labelClass}>
              Fecha
              <input
                type="datetime-local"
                className={inputClass}
                value={state.publishedAt || toDatetimeLocal(new Date())}
                onChange={(e) => setField('publishedAt', e.target.value)}
                disabled={disabled}
              />
            </label>
          </div>
          <label className="flex items-start gap-3 rounded-xl border border-slate-200 bg-slate-50 px-3 py-3 text-sm text-slate-700">
            <input
              type="checkbox"
              className="mt-0.5 h-4 w-4 rounded border-slate-300"
              checked={state.featured}
              onChange={(e) => setField('featured', e.target.checked)}
              disabled={disabled}
            />
            <span>
              <span className="font-semibold">Destacar (máximo 3)</span>
              <span className="mt-0.5 block text-xs text-slate-500">
                Aparece en el bloque destacado del listado público. Si hay más de tres, se baja la más antigua.
              </span>
            </span>
          </label>
          <label className={labelClass}>
            Resumen
            <textarea
              className={textareaClass}
              rows={3}
              value={state.summary}
              onChange={(e) => setField('summary', e.target.value)}
              required
              disabled={disabled}
            />
          </label>
          <label className={labelClass}>
            Cuerpo
            <textarea
              className={`${textareaClass} min-h-48 lg:min-h-88`}
              rows={12}
              value={state.body}
              onChange={(e) => setField('body', e.target.value)}
              required
              disabled={disabled}
            />
          </label>
          <label className={labelClass}>
            Bloque Destacado
            <textarea
              className={textareaClass}
              rows={3}
              value={state.highlightText}
              onChange={(e) => setField('highlightText', e.target.value)}
              disabled={disabled}
              placeholder="Opcional. Si está vacío, no se muestra en la nota."
            />
          </label>
        </AdminFormSection>
      </div>

      <AdminFormSection title="SEO" description="Título y descripción para buscadores y redes.">
        <label className={labelClass}>
          Título SEO
          <input
            className={inputClass}
            value={state.seoTitle}
            onChange={(e) => setField('seoTitle', e.target.value)}
            disabled={disabled}
            maxLength={180}
          />
        </label>
        <label className={labelClass}>
          Descripción SEO
          <textarea
            className={textareaClass}
            rows={2}
            value={state.seoDescription}
            onChange={(e) => setField('seoDescription', e.target.value)}
            disabled={disabled}
            maxLength={320}
          />
        </label>
      </AdminFormSection>

      <AdminFormSection title="Relacionadas" description="Hasta 3 notas sugeridas. Si no elegís, se usan de la misma categoría.">
        <select
          multiple
          className={`${inputClass} min-h-36`}
          value={state.relatedIds}
          disabled={disabled}
          onChange={(e) =>
            setField(
              'relatedIds',
              [...e.target.selectedOptions].map((o) => o.value).slice(0, 3),
            )
          }
        >
          {newsList
            .filter((n) => String(n.id) !== String(currentId))
            .map((n) => (
              <option key={n.id} value={n.id}>
                {n.title}
              </option>
            ))}
        </select>
      </AdminFormSection>

      <AdminFormSection
        title="Documentos"
        description="Folleto u otros archivos. En la noticia pública aparece un botón para abrirlos."
      >
        <NewsAttachmentsFields
          attachments={state.attachments}
          onChange={(v) => setField('attachments', v)}
          disabled={disabled}
        />
      </AdminFormSection>

      <AdminFormSection title="Vista previa" description="Cómo se verá el título y el recorte para WhatsApp.">
        <div className="grid gap-4 lg:grid-cols-2">
          <article className="rounded-2xl border border-slate-200 bg-white p-4">
            <p className="text-[11px] font-bold uppercase tracking-wide text-slate-500">Nota</p>
            <h3 className="mt-2 font-display text-xl font-extrabold">{state.title || 'Sin título'}</h3>
            <p className="mt-2 text-sm text-slate-600">{state.summary || 'Resumen…'}</p>
          </article>
          <article className="overflow-hidden rounded-2xl border border-slate-200 bg-[#efeae2]">
            <div className="h-28 bg-slate-200">
              {state.imageUrl ? (
                <img src={state.imageUrl} alt="" className="h-full w-full object-cover" />
              ) : null}
            </div>
            <div className="bg-white p-3">
              <p className="text-[11px] uppercase text-slate-500">trancas.gob.ar</p>
              <p className="mt-1 text-sm font-bold text-slate-900">
                {state.seoTitle || state.title || 'Título'}
              </p>
              <p className="mt-1 line-clamp-2 text-xs text-slate-600">
                {state.seoDescription || state.summary}
              </p>
              <p className="mt-2 truncate text-[11px] text-slate-400">{shareUrl}</p>
            </div>
          </article>
        </div>
      </AdminFormSection>
    </>
  )
}
