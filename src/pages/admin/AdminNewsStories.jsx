import { useRef, useState } from 'react'
import { ImagePlus, Trash2 } from 'lucide-react'
import { NewsAdminPage } from '../../components/admin/news/NewsAdminPage.jsx'
import { NewsPicker } from '../../components/admin/news/NewsPicker.jsx'
import { SortableList } from '../../components/admin/news/SortableList.jsx'
import { NewsStories } from '../../components/city/NewsStories.jsx'
import { ConfirmDialog } from '../../components/ui/ConfirmDialog.jsx'
import { Modal } from '../../components/ui/Modal.jsx'
import { useLoaded } from '../../hooks/useLoaded.js'
import { fetchCategories } from '../../services/categoriesService.js'
import { uploadMediaImage } from '../../services/mediaUploadService.js'
import {
  createStoryGroup,
  deleteStoryGroup,
  fetchAdminNews,
  fetchAdminStoryGroups,
  reorderStoryGroups,
  updateStoryGroup,
} from '../../services/newsService.js'
import { formatNewsDate } from '../../utils/formatDate.js'
import { getResponsiveMediaImage } from '../../utils/imageUrl.js'
import { fold } from '../../utils/newsEditorState.js'

const TITLE_MAX = 12
const EMPTY_GROUP = {
  title: '',
  coverImageUrl: '',
  type: 'auto',
  itemCount: 5,
  isActive: true,
  startsAt: '',
  endsAt: '',
  categoryIds: [],
  newsIds: [],
}

async function loadStories() {
  const [groups, categories, news] = await Promise.all([fetchAdminStoryGroups(), fetchCategories(), fetchAdminNews()])
  return { groups, categories, news }
}

const day = (value) => formatNewsDate(`${value}T12:00:00-03:00`)

function groupState(group) {
  if (!group.isActive) return ['Pausada', '']
  if (group.isCurrent && !group.items.length) return ['Sin notas', 'draft']
  if (group.isCurrent) return ['En el inicio', 'ok']
  const today = new Date().toLocaleDateString('sv-SE', { timeZone: 'America/Argentina/Tucuman' })
  return group.startsAt && group.startsAt > today ? [`Desde el ${day(group.startsAt)}`, 'scheduled'] : ['Terminada', '']
}

function Round({ url }) {
  const { src } = getResponsiveMediaImage(url, { widths: [180], fallbackWidth: 180 })
  return src ? <img className="na-round" src={src} alt="" draggable={false} /> : <span className="na-round" />
}

export function AdminNewsStories() {
  const { data, loading, error, setData, reload } = useLoaded(loadStories)
  const [toast, setToast] = useState(null)
  const [editing, setEditing] = useState(null)
  const [target, setTarget] = useState(null)
  const [deleting, setDeleting] = useState(false)
  const { groups = [], categories = [], news = [] } = data || {}
  const live = groups.filter((g) => g.isCurrent && g.items.length)

  async function reorder(next) {
    try {
      await reorderStoryGroups(next.map((g) => g.id))
    } catch (e) {
      setToast({ variant: 'error', message: e.message })
      reload()
    }
  }

  async function remove() {
    setDeleting(true)
    try {
      await deleteStoryGroup(target.id)
      setData({ groups: groups.filter((g) => g.id !== target.id) })
      setToast({ variant: 'success', message: 'Historia eliminada.' })
    } catch (e) {
      setToast({ variant: 'error', message: e.message })
    }
    setDeleting(false)
    setTarget(null)
  }

  return (
    <NewsAdminPage loading={loading} error={error} toast={toast} onToastEnd={setToast}>
      <ConfirmDialog
        open={Boolean(target)}
        onClose={() => setTarget(null)}
        title={`¿Eliminar la historia «${target?.title}»?`}
        description="Deja de mostrarse en el inicio. Las notas no se borran."
        confirmLabel="Eliminar"
        loading={deleting}
        onConfirm={remove}
      />
      {editing ? (
        <StoryForm
          group={editing}
          categories={categories}
          news={news}
          onClose={() => setEditing(null)}
          onDone={() => {
            setEditing(null)
            setToast({ variant: 'success', message: 'Historia guardada.' })
            reload()
          }}
        />
      ) : null}
      <div className="na-stack">
        <section className="na-card">
          <div className="na-toolbar">
            <h2>Historias del inicio</h2>
            <button type="button" className="na-btn na-btn--ink" onClick={() => setEditing(EMPTY_GROUP)}>
              Nueva historia
            </button>
          </div>
          {live.length ? (
            <NewsStories groups={live} />
          ) : (
            <p className="na-hint">Sin historias vigentes, el inicio arma los círculos solo con las categorías principales.</p>
          )}
          {live.length > 8 ? <p className="na-warn">En el inicio entran las primeras 8.</p> : null}
        </section>
        {groups.length ? (
          <SortableList
            items={groups}
            getKey={(g) => g.id}
            getName={(g) => g.title}
            onChange={(next) => setData({ groups: next })}
            onCommit={reorder}
          >
            {(g) => {
              const [label, tone] = groupState(g)
              return (
                <>
                  <Round url={g.coverUrl} />
                  <button type="button" className="na-name" onClick={() => setEditing(g)}>
                    <span className="flex flex-wrap items-center gap-x-2 gap-y-1">
                      {g.title} <span className={`na-state ${tone ? `na-state--${tone}` : ''}`}>{label}</span>
                    </span>
                    <small>
                      {g.type === 'manual' ? 'Notas elegidas' : 'Automática'} · {g.items.length === 1 ? '1 nota' : `${g.items.length} notas`}
                      {g.endsAt ? ` · hasta el ${day(g.endsAt)}` : ''}
                    </small>
                  </button>
                  <button type="button" className="na-icon" aria-label={`Eliminar ${g.title}`} onClick={() => setTarget(g)}>
                    <Trash2 size={18} aria-hidden />
                  </button>
                </>
              )
            }}
          </SortableList>
        ) : null}
      </div>
    </NewsAdminPage>
  )
}

function StoryForm({ group, categories, news, onClose, onDone }) {
  const [form, setForm] = useState(() =>
    Object.fromEntries(Object.keys(EMPTY_GROUP).map((key) => [key, group[key] ?? EMPTY_GROUP[key]])),
  )
  const [busy, setBusy] = useState('')
  const [error, setError] = useState('')
  const [query, setQuery] = useState('')
  const file = useRef(null)
  const set = (patch) => setForm((prev) => ({ ...prev, ...patch }))
  const manual = form.type === 'manual'
  const options = categories
    .filter((c) => fold(c.name).includes(fold(query)))
    .sort((a, b) => (a.kind === b.kind ? a.name.localeCompare(b.name, 'es') : a.kind === 'principal' ? -1 : 1))

  async function upload(event) {
    const [image] = event.target.files
    event.target.value = ''
    if (!image) return
    setBusy('upload')
    setError('')
    try {
      set({ coverImageUrl: await uploadMediaImage(image, 'cover') })
    } catch (e) {
      setError(e.message)
    }
    setBusy('')
  }

  async function submit(event) {
    event.preventDefault()
    if (manual ? form.newsIds.length < 3 : !form.categoryIds.length) {
      setError(manual ? 'Elegí al menos 3 notas.' : 'Elegí al menos una categoría o etiqueta.')
      return
    }
    setBusy('save')
    setError('')
    const payload = { ...form, title: form.title.trim(), ...(manual ? { itemCount: Math.min(5, form.newsIds.length) } : {}) }
    try {
      if (group.id) await updateStoryGroup(group.id, payload)
      else await createStoryGroup(payload)
      onDone()
    } catch (e) {
      setError(e.message)
      setBusy('')
    }
  }

  return (
    <Modal
      open
      onClose={onClose}
      loading={Boolean(busy)}
      title={group.id ? 'Editar historia' : 'Nueva historia'}
      footer={
        <div className="na">
          {error ? (
            <p className="na-error" role="alert">
              {error}
            </p>
          ) : null}
          <div className="flex justify-end gap-2">
            <button type="button" className="na-btn" disabled={Boolean(busy)} onClick={onClose}>
              Cancelar
            </button>
            <button type="submit" form="story-form" className="na-btn na-btn--ink" disabled={Boolean(busy)}>
              {busy === 'save' ? 'Guardando…' : 'Guardar'}
            </button>
          </div>
        </div>
      }
    >
      <form id="story-form" className="na na-stack" onSubmit={submit}>
        <label className="na-label">
          Título
          <input
            className="na-input"
            required
            maxLength={TITLE_MAX}
            value={form.title}
            onChange={(event) => set({ title: event.target.value })}
          />
          <small>
            {form.title.length} de {TITLE_MAX} letras
          </small>
        </label>

        <div className="na-cover-pick">
          <Round url={form.coverImageUrl || group.items?.[0]?.imageUrl} />
          <div>
            <button type="button" className="na-btn" disabled={Boolean(busy)} onClick={() => file.current.click()}>
              <ImagePlus size={18} aria-hidden /> {busy === 'upload' ? 'Subiendo…' : 'Elegir portada'}
            </button>
            {form.coverImageUrl ? (
              <button type="button" className="na-btn na-btn--quiet" onClick={() => set({ coverImageUrl: '' })}>
                Quitar
              </button>
            ) : (
              <p className="na-hint">Sin portada usa la foto de la nota más nueva.</p>
            )}
            <input ref={file} type="file" accept="image/jpeg,image/png,image/webp" hidden onChange={upload} />
          </div>
        </div>

        <div className="na-seg na-seg--full" role="group" aria-label="Cómo se arma">
          {[
            ['auto', 'Automática'],
            ['manual', 'Elegir notas'],
          ].map(([type, label]) => (
            <button key={type} type="button" aria-pressed={form.type === type} onClick={() => set({ type })}>
              {label}
            </button>
          ))}
        </div>

        {manual ? (
          <NewsPicker
            ids={form.newsIds.map(String)}
            onChange={(newsIds) => set({ newsIds })}
            news={news}
            max={5}
            label="Buscar notas para la historia"
          />
        ) : (
          <>
            <div className="na-label">
              Muestra lo último de
              <input
                type="search"
                className="na-input"
                aria-label="Buscar categorías o etiquetas"
                placeholder="Buscar categoría o etiqueta"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
              />
              <div className="na-options" style={{ maxHeight: 200 }}>
                {options.map((c) => (
                  <label key={c.id} className="na-check px-2">
                    <input
                      type="checkbox"
                      checked={form.categoryIds.includes(c.id)}
                      onChange={(event) =>
                        set({
                          categoryIds: event.target.checked
                            ? [...form.categoryIds, c.id]
                            : form.categoryIds.filter((id) => id !== c.id),
                        })
                      }
                    />
                    {c.name} {c.kind === 'principal' ? <small>principal</small> : null}
                  </label>
                ))}
              </div>
            </div>
            <div className="na-label">
              Cuántas notas
              <div className="na-seg" role="group" aria-label="Cuántas notas">
                {[3, 4, 5].map((n) => (
                  <button key={n} type="button" aria-pressed={form.itemCount === n} onClick={() => set({ itemCount: n })}>
                    {n}
                  </button>
                ))}
              </div>
            </div>
          </>
        )}

        <div className="na-two">
          <label className="na-label">
            Desde (opcional)
            <input type="date" className="na-input" value={form.startsAt} onChange={(e) => set({ startsAt: e.target.value })} />
          </label>
          <label className="na-label">
            Hasta (opcional)
            <input
              type="date"
              className="na-input"
              value={form.endsAt}
              min={form.startsAt || undefined}
              onChange={(e) => set({ endsAt: e.target.value })}
            />
          </label>
        </div>
        <label className="na-check">
          <input type="checkbox" checked={form.isActive} onChange={(event) => set({ isActive: event.target.checked })} />
          <span>
            <b>Mostrar en el inicio</b>
          </span>
        </label>
      </form>
    </Modal>
  )
}
