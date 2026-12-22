import { useCallback, useEffect, useMemo, useState } from 'react'
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom'
import { ArrowLeft, ExternalLink, Eye } from 'lucide-react'
import { NewsAttachmentsFields } from '../../components/admin/NewsAttachmentsFields.jsx'
import { Notice } from '../../components/admin/news/Notice.jsx'
import { NewsPicker } from '../../components/admin/news/NewsPicker.jsx'
import { NewsPreview } from '../../components/admin/news/NewsPreview.jsx'
import { PhotosField } from '../../components/admin/news/PhotosField.jsx'
import {
  FeaturedToggle,
  PublishChecklist,
  PublishStatus,
} from '../../components/admin/news/PublishPanel.jsx'
import { RichTextEditor } from '../../components/admin/news/RichTextEditor.jsx'
import { CategorySelect, TagsInput } from '../../components/admin/news/TaxonomyFields.jsx'
import { ConfirmDialog } from '../../components/ui/ConfirmDialog.jsx'
import { useAuth } from '../../hooks/useAuth.js'
import { useContentEditorConcurrencyConflict } from '../../hooks/useContentEditorConcurrencyConflict.jsx'
import { useUnsavedGuard } from '../../hooks/useUnsavedGuard.js'
import { fetchCategories } from '../../services/categoriesService.js'
import { createNews, deleteNews, fetchAdminNews, fetchNewsById, updateNews } from '../../services/newsService.js'
import { ROUTES } from '../../utils/constants.js'
import { formatNewsDateTime } from '../../utils/formatDate.js'
import {
  EMPTY_NEWS,
  clearBackup,
  focusField,
  isFuture,
  newsFromServer,
  newsToPayload,
  publishChecklist,
  readBackup,
  writeBackup,
} from '../../utils/newsEditorState.js'
import { newsDetailPath, slugifyNewsTitle } from '../../utils/newsUrls.js'
import '../../components/admin/news/newsAdmin.css'

const SAVED_MESSAGES = {
  draft: 'Borrador guardado.',
  scheduled: 'Nota programada.',
  published: 'Nota publicada.',
}

export function AdminNewsEditor() {
  const { id } = useParams()
  const [state, setState] = useState({ status: 'loading' })

  const load = useCallback(async () => {
    const [saved, categories, news] = await Promise.all([
      id ? fetchNewsById(id) : null,
      fetchCategories(),
      fetchAdminNews(),
    ])
    if (id && !saved) return { status: 'missing' }
    return { status: 'ready', saved, categories, news }
  }, [id])

  useEffect(() => {
    let cancelled = false
    load()
      .catch((error) => ({ status: 'error', message: error.message }))
      .then((next) => {
        if (!cancelled) setState(next)
      })
    return () => {
      cancelled = true
    }
  }, [load])

  if (state.status === 'loading') {
    return (
      <div className="na" aria-busy="true" aria-label="Cargando la nota">
        <div className="na-skel" style={{ height: 52 }} />
        <div className="na-editor">
          <div className="na-skel" style={{ height: 640 }} />
          <div className="na-skel" style={{ height: 420 }} />
        </div>
      </div>
    )
  }
  if (state.status !== 'ready') {
    return (
      <div className="na na-card na-empty">
        <h1>{state.status === 'missing' ? 'Esa nota no existe o fue eliminada' : 'No se pudo abrir la nota'}</h1>
        {state.message ? <p>{state.message}</p> : null}
        <Link to={ROUTES.adminNews} className="na-btn na-btn--ink">
          Volver a Noticias
        </Link>
      </div>
    )
  }
  return <EditorForm id={id} saved={state.saved} categories={state.categories} news={state.news} />
}

function EditorForm({ id, saved, categories: initialCategories, news }) {
  const navigate = useNavigate()
  const location = useLocation()
  const { user } = useAuth()
  const [server, setServer] = useState(saved)
  const [base, setBase] = useState(() => (saved ? newsFromServer(saved) : EMPTY_NEWS))
  const [form, setForm] = useState(base)
  const [editorKey, setEditorKey] = useState(0)
  const [categories, setCategories] = useState(initialCategories)
  const [backup, setBackup] = useState(() => readBackup(id))
  const [busy, setBusy] = useState('')
  const [uploading, setUploading] = useState(false)
  const [preview, setPreview] = useState(false)
  const [leaving, setLeaving] = useState('')
  const [deleting, setDeleting] = useState(false)
  const [toast, setToast] = useState(() => (location.state?.flash ? { variant: 'success', message: location.state.flash } : null))
  const [slugEdited, setSlugEdited] = useState(Boolean(saved))

  const dirty = useMemo(() => JSON.stringify(form) !== JSON.stringify(base), [form, base])
  const update = useCallback((patch) => setForm((prev) => ({ ...prev, ...patch(prev) })), [])
  const set = (key) => (value) => setForm((prev) => ({ ...prev, [key]: value }))
  const notify = useCallback((variant, message) => setToast({ variant, message }), [])
  const dismissToast = useCallback(() => setToast(null), [])
  const slug = slugEdited && form.slug ? form.slug : slugifyNewsTitle(form.title)
  const isLive = server && base.status === 'published'

  useUnsavedGuard(dirty, setLeaving)

  // Mientras se ofrece recuperar una copia, no se pisa.
  useEffect(() => {
    if (!dirty || backup) return undefined
    const timer = setTimeout(() => writeBackup(id, form, server?.updatedAt), 800)
    return () => clearTimeout(timer)
  }, [dirty, backup, form, id, server])

  function replaceForm(next) {
    setForm(next)
    setEditorKey((key) => key + 1)
  }

  const persist = useCallback(
    async (values, forceOverwrite = false) => {
      const payload = { ...newsToPayload({ ...values, slug }, base), forceOverwrite }
      if (!id) {
        const created = await createNews(payload)
        clearBackup()
        navigate(ROUTES.adminNewsEdit(created.id), { replace: true, state: { flash: SAVED_MESSAGES[created.status] } })
        return
      }
      const result = await updateNews(id, { ...payload, expectedUpdatedAt: server.updatedAt })
      const next = { ...newsFromServer(result), gallery: values.gallery, attachments: values.attachments }
      clearBackup(id)
      setServer(result)
      setBase(next)
      setForm(next)
      notify('success', isLive && result.status === 'published' ? 'Cambios guardados.' : SAVED_MESSAGES[result.status])
    },
    [base, id, isLive, navigate, notify, server, slug],
  )

  const { conflictDialog, handleConflict } = useContentEditorConcurrencyConflict({
    reloadFromServer: async () => {
      const latest = await fetchNewsById(id)
      if (!latest) throw new Error('La nota ya no existe.')
      clearBackup(id)
      setServer(latest)
      setBase(newsFromServer(latest))
      replaceForm(newsFromServer(latest))
    },
    persistContent: () => persist(form, true),
    entityLabel: 'esta nota',
    onReloadSuccess: () => notify('success', 'Se cargó la última versión.'),
    onReloadError: (error) => notify('error', error.message),
    onForceSaveError: (error) => notify('error', error.message),
  })

  async function save(status = form.status) {
    const values = { ...form, status }
    const missing = publishChecklist(values).filter((item) =>
      status === 'draft' ? item.id === 'ne-title' && !item.done : item.required && !item.done,
    )
    if (missing.length) {
      notify('error', `Falta completar: ${missing.map((item) => item.label.toLowerCase()).join(', ')}.`)
      focusField(missing[0].id)
      return
    }
    if (status === 'scheduled' && !isFuture(values.publishedAt)) {
      notify('error', 'Para programarla elegí una fecha y hora que todavía no hayan pasado.')
      return
    }
    setBusy('save')
    try {
      await persist(values)
    } catch (error) {
      if (!handleConflict(error)) notify('error', error.message)
    }
    setBusy('')
  }

  async function remove() {
    setBusy('delete')
    try {
      await deleteNews(id)
      clearBackup(id)
      navigate(ROUTES.adminNews, { replace: true, state: { flash: 'Nota eliminada.' } })
    } catch (error) {
      setDeleting(false)
      setBusy('')
      notify('error', error.message)
    }
  }

  const author = server?.createdByUser?.fullName || (server ? '' : user?.fullName || user?.name) || 'Municipalidad de Trancas'
  const category = categories.find((c) => String(c.id) === form.categoryId)
  const previewNews = {
    ...form,
    id: id || 'previa',
    slug,
    category: category?.name || '',
    categorySlug: category?.slug || '',
    publishedAt: form.publishedAt ? new Date(form.publishedAt).toISOString() : new Date().toISOString(),
    createdByUser: { fullName: author },
    galleryItems: form.gallery,
  }
  const locked = Boolean(busy) || uploading
  const wasLive = base.status !== 'draft' && Boolean(server)
  const mainLabel =
    form.status === 'draft'
      ? 'Guardar borrador'
      : wasLive
        ? 'Guardar cambios'
        : form.status === 'scheduled' || isFuture(form.publishedAt)
          ? 'Programar'
          : 'Publicar'
  const saveState = busy === 'save' ? 'Guardando…' : uploading ? 'Subiendo fotos…' : dirty ? 'Cambios sin guardar' : server ? 'Todo guardado' : ''

  return (
    <div className="na">
      {toast ? <Notice variant={toast.variant} message={toast.message} onDismiss={dismissToast} /> : null}
      {conflictDialog}
      <ConfirmDialog
        open={Boolean(leaving)}
        onClose={() => setLeaving('')}
        title="Hay cambios sin guardar"
        description="Si salís ahora, los cambios no se publican ni se guardan en la nota."
        confirmLabel="Salir sin guardar"
        cancelLabel="Seguir editando"
        onConfirm={() => {
          clearBackup(id)
          navigate(leaving)
        }}
      />
      <ConfirmDialog
        open={deleting}
        onClose={() => setDeleting(false)}
        title="¿Eliminar esta nota?"
        description={`Se borra «${base.title}» con sus fotos y documentos. No se puede deshacer.`}
        confirmLabel="Eliminar"
        loading={busy === 'delete'}
        onConfirm={remove}
      />
      {preview ? <NewsPreview news={previewNews} onClose={() => setPreview(false)} /> : null}

      <header className="na-bar">
        <Link to={ROUTES.adminNews} className="na-icon" aria-label="Volver a Noticias">
          <ArrowLeft size={20} aria-hidden />
        </Link>
        <div className="na-bar__title">
          <h1>{server ? 'Editar nota' : 'Nueva nota'}</h1>
          <p role="status" data-dirty={dirty || undefined}>
            {saveState}
          </p>
        </div>
        <div className="na-bar__actions">
          {isLive ? (
            <a href={newsDetailPath(server)} target="_blank" rel="noreferrer" className="na-btn na-only-d">
              <ExternalLink size={17} aria-hidden /> Ver en el sitio
            </a>
          ) : null}
          {!wasLive && form.status !== 'draft' ? (
            <button type="button" className="na-btn na-only-d" disabled={locked} onClick={() => save('draft')}>
              Guardar borrador
            </button>
          ) : null}
          <button type="button" className="na-btn" onClick={() => setPreview(true)}>
            <Eye size={18} aria-hidden /> Vista previa
          </button>
          <button
            type="button"
            className="na-btn na-btn--ink"
            disabled={locked || (Boolean(server) && !dirty)}
            onClick={() => save()}
          >
            {mainLabel}
          </button>
        </div>
      </header>

      {backup ? (
        <div className="na-restore" role="status">
          <p>
            Quedaron cambios sin guardar del {formatNewsDateTime(new Date(backup.at).toISOString())}
            {backup.form.title ? <> en «{backup.form.title}»</> : null}.
          </p>
          <button
            type="button"
            className="na-btn na-btn--ink"
            onClick={() => {
              // Con la versión de entonces, para avisar si otra persona guardó en el medio.
              if (server && backup.updatedAt) setServer({ ...server, updatedAt: backup.updatedAt })
              setSlugEdited(Boolean(server))
              replaceForm(backup.form)
              setBackup(null)
            }}
          >
            Recuperar
          </button>
          <button
            type="button"
            className="na-btn"
            onClick={() => {
              clearBackup(id)
              setBackup(null)
            }}
          >
            Descartar
          </button>
        </div>
      ) : null}

      <fieldset className="na-editor" disabled={busy === 'save'}>
        <div className="na-main">
          <section className="na-card">
            <label className="na-label">
              Título
              <textarea
                id="ne-title"
                className="na-input na-title"
                rows={1}
                maxLength={500}
                value={form.title}
                placeholder="Qué pasó, en una línea"
                onChange={(event) => set('title')(event.target.value.replace(/\n/g, ' '))}
              />
            </label>
            <label className="na-label">
              Bajada
              <textarea
                id="ne-summary"
                className="na-input na-summary"
                rows={2}
                value={form.summary}
                placeholder="Lo más importante, en una o dos oraciones"
                onChange={(event) => set('summary')(event.target.value)}
              />
            </label>
            <div className="na-label">
              Texto
              <RichTextEditor
                key={editorKey}
                id="ne-body"
                label="Texto de la nota"
                placeholder="Escribí o pegá el texto. Desde Word se conservan subtítulos, negritas, listas y enlaces."
                initialValue={form.body}
                onChange={set('body')}
                disabled={busy === 'save'}
              />
            </div>
          </section>

          <section className="na-card">
            <h2>Fotos</h2>
            <PhotosField form={form} update={update} disabled={Boolean(busy)} onBusy={setUploading} notify={notify} />
          </section>

          <section className="na-card na-optional">
            <h2>Opcionales</h2>
            <details>
              <summary>
                Notas relacionadas <small>{form.relatedIds.length ? `${form.relatedIds.length} elegidas` : 'Automáticas'}</small>
              </summary>
              <p className="na-hint">Si no elegís ninguna, se muestran las que comparten etiquetas o categoría.</p>
              <NewsPicker
                ids={form.relatedIds}
                onChange={set('relatedIds')}
                news={news.filter((n) => n.id !== id)}
                max={3}
                label="Buscar notas relacionadas"
              />
            </details>
            <details>
              <summary>
                Documentos <small>{form.attachments.length || 'Ninguno'}</small>
              </summary>
              <NewsAttachmentsFields
                attachments={form.attachments}
                onChange={set('attachments')}
                disabled={Boolean(busy)}
                onNotify={(toastData) => setToast(toastData)}
                onBusyChange={setUploading}
              />
            </details>
            <details>
              <summary>
                Dirección de la nota <small>{slugEdited && !server ? 'Personalizada' : 'Automática'}</small>
              </summary>
              <label className="na-label">
                Texto del enlace
                <input
                  className="na-input"
                  value={slugEdited ? form.slug : slug}
                  onChange={(event) => {
                    setSlugEdited(true)
                    set('slug')(event.target.value)
                  }}
                  onBlur={() => {
                    if (!form.slug.trim()) setSlugEdited(false)
                    else if (slugEdited) set('slug')(slugifyNewsTitle(form.slug))
                  }}
                />
              </label>
              <p className="na-hint">Los enlaces que ya se compartieron siguen funcionando aunque la cambies.</p>
            </details>
            <details>
              <summary>
                Buscadores y redes <small>{form.seoTitle || form.seoDescription ? 'Personalizado' : 'Usa título y bajada'}</small>
              </summary>
              <label className="na-label">
                Título para Google y redes
                <input
                  className="na-input"
                  maxLength={180}
                  value={form.seoTitle}
                  placeholder={form.title}
                  onChange={(event) => set('seoTitle')(event.target.value)}
                />
              </label>
              <label className="na-label">
                Descripción
                <textarea
                  className="na-input"
                  rows={3}
                  maxLength={320}
                  value={form.seoDescription}
                  placeholder={form.summary}
                  onChange={(event) => set('seoDescription')(event.target.value)}
                />
              </label>
            </details>
          </section>
        </div>

        <aside className="na-aside" aria-label="Publicación">
          <section className="na-card">
            <h2>Publicación</h2>
            <PublishStatus form={form} update={update} />
            <PublishChecklist form={form} />
          </section>
          <section className="na-card">
            <CategorySelect value={form.categoryId} onChange={set('categoryId')} categories={categories} />
            <TagsInput
              tags={form.tags}
              onChange={set('tags')}
              categories={categories}
              categoryId={form.categoryId}
              text={`${form.title} ${form.summary} ${form.body}`}
              onCreated={(created) => setCategories((prev) => [...prev, created])}
              notify={notify}
            />
            <label className="na-label">
              Firma
              <input
                className="na-input"
                maxLength={180}
                value={form.byline}
                placeholder={author}
                onChange={(event) => set('byline')(event.target.value)}
              />
            </label>
            <FeaturedToggle checked={form.featured} onChange={set('featured')} news={news} currentId={id} />
          </section>
          {server ? (
            <section className="na-card">
              <dl className="na-figures">
                <div>
                  <dt>Lecturas</dt>
                  <dd>{server.stats.views.toLocaleString('es-AR')}</dd>
                </div>
                <div>
                  <dt>Compartidas</dt>
                  <dd>{server.stats.shares.total.toLocaleString('es-AR')}</dd>
                </div>
                <div>
                  <dt>Les sirvió</dt>
                  <dd>{server.stats.usefulYes.toLocaleString('es-AR')}</dd>
                </div>
              </dl>
              <button type="button" className="na-btn na-btn--danger" disabled={locked} onClick={() => setDeleting(true)}>
                Eliminar nota
              </button>
            </section>
          ) : null}
        </aside>
      </fieldset>
    </div>
  )
}
