import { useState } from 'react'
import { Trash2 } from 'lucide-react'
import { NewsAdminPage } from '../../components/admin/news/NewsAdminPage.jsx'
import { SortableList } from '../../components/admin/news/SortableList.jsx'
import { Button } from '../../components/ui/Button.jsx'
import { Modal } from '../../components/ui/Modal.jsx'
import { useLoaded } from '../../hooks/useLoaded.js'
import {
  createCategory,
  deleteCategory,
  fetchCategories,
  reorderCategories,
  updateCategory,
} from '../../services/categoriesService.js'
import { fetchNewsSettings, updateNewsSettings } from '../../services/newsService.js'
import { fold } from '../../utils/newsEditorState.js'

const MAX_TOPICS = 4
const notes = (total = 0) => (total === 1 ? '1 nota' : `${total} notas`)

async function loadCategories() {
  const [categories, settings] = await Promise.all([fetchCategories(), fetchNewsSettings()])
  return { categories, ...settings }
}

export function AdminNewsCategories() {
  const { data, loading, error, setData, reload } = useLoaded(loadCategories)
  const [toast, setToast] = useState(null)
  const [editing, setEditing] = useState(null)
  const [query, setQuery] = useState('')

  async function run(task, message) {
    try {
      await task()
      if (message) setToast({ variant: 'success', message })
      return true
    } catch (e) {
      setToast({ variant: 'error', message: e.message })
      await reload()
      return false
    }
  }

  const { categories = [], topicIds = [], usage = {} } = data || {}
  const main = categories.filter((c) => c.kind === 'principal')
  const tags = categories
    .filter((c) => c.kind !== 'principal' && fold(c.name).includes(fold(query)))
    .sort((a, b) => a.name.localeCompare(b.name, 'es'))
  const topics = topicIds.map((id) => categories.find((c) => c.id === id)).filter(Boolean)

  const reorderMain = (next) => setData({ categories: [...next, ...categories.filter((c) => c.kind !== 'principal')] })
  const saveTopics = (next) => {
    setData({ topicIds: next })
    run(() => updateNewsSettings({ topicIds: next.map(Number) }))
  }
  const toggleChip = (category) => {
    const showOnHome = !category.showOnHome
    setData({ categories: categories.map((c) => (c.id === category.id ? { ...c, showOnHome } : c)) })
    run(() => updateCategory(category.id, { showOnHome }))
  }

  return (
    <NewsAdminPage loading={loading} error={error} toast={toast} onToastEnd={setToast}>
      {editing ? (
        <CategoryForm
          category={editing}
          total={usage[editing.id]}
          onClose={() => setEditing(null)}
          onDone={(message) => {
            setEditing(null)
            setToast({ variant: 'success', message })
            reload()
          }}
        />
      ) : null}
      <div className="na-stack">
        <div className="na-cols">
          <section className="na-card">
            <div className="na-toolbar">
              <h2>Categorías principales</h2>
              <button type="button" className="na-btn" onClick={() => setEditing({ kind: 'principal', showOnHome: true })}>
                Agregar
              </button>
            </div>
            <p className="na-hint">El orden es el de los filtros de Noticias. Marcá cuáles se ven de entrada; las demás quedan en «Filtros».</p>
            <SortableList
              items={main}
              getKey={(c) => c.id}
              getName={(c) => c.name}
              onChange={reorderMain}
              onCommit={(next) => run(() => reorderCategories(next.map((c) => c.id)))}
            >
              {(c) => (
                <>
                  <button type="button" className="na-name" onClick={() => setEditing(c)}>
                    {c.name} <small>{notes(usage[c.id])}</small>
                  </button>
                  <label className="na-check">
                    <input
                      type="checkbox"
                      checked={c.showOnHome}
                      aria-label={`Mostrar ${c.name} en los filtros`}
                      onChange={() => toggleChip(c)}
                    />
                    <small>A la vista</small>
                  </label>
                </>
              )}
            </SortableList>
          </section>

          <section className="na-card">
            <h2>Explorá por tema</h2>
            <p className="na-hint">
              {topics.length
                ? 'Hasta cuatro, en este orden. Cada tema usa la foto de su nota más nueva; si no tiene ninguna con foto, no se muestra.'
                : 'Ahora se muestran las primeras cuatro categorías principales. Elegí otras si querés cambiarlas.'}
            </p>
            <SortableList
              items={topics}
              getKey={(c) => c.id}
              getName={(c) => c.name}
              onChange={(next) => setData({ topicIds: next.map((c) => c.id) })}
              onCommit={(next) => saveTopics(next.map((c) => c.id))}
            >
              {(c) => (
                <>
                  <span className="na-grow">
                    <b>{c.name}</b> <small>{notes(usage[c.id])}</small>
                  </span>
                  <button
                    type="button"
                    className="na-icon"
                    aria-label={`Quitar ${c.name} de los temas`}
                    onClick={() => saveTopics(topicIds.filter((id) => id !== c.id))}
                  >
                    <Trash2 size={18} aria-hidden />
                  </button>
                </>
              )}
            </SortableList>
            {topics.length < MAX_TOPICS ? (
              <label className="na-label">
                Agregar un tema
                <select
                  className="na-input"
                  value=""
                  onChange={(event) => saveTopics([...topics.map((c) => c.id), event.target.value])}
                >
                  <option value="">Elegí una categoría o etiqueta</option>
                  {categories
                    .filter((c) => usage[c.id] && !topicIds.includes(c.id))
                    .sort((a, b) => a.name.localeCompare(b.name, 'es'))
                    .map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.name} ({notes(usage[c.id])})
                      </option>
                    ))}
                </select>
              </label>
            ) : null}
          </section>
        </div>

        <section className="na-card">
          <div className="na-toolbar">
            <h2>Etiquetas</h2>
            <button type="button" className="na-btn" onClick={() => setEditing({ kind: 'tag' })}>
              Agregar
            </button>
          </div>
          <input
            type="search"
            className="na-input"
            aria-label="Buscar una etiqueta"
            placeholder="Buscar una etiqueta"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
          />
          {tags.length ? (
            <div className="na-tags">
              {tags.map((c) => (
                <button key={c.id} type="button" onClick={() => setEditing(c)}>
                  {c.name} <small>{usage[c.id] || 0}</small>
                </button>
              ))}
            </div>
          ) : (
            <p className="na-hint">{query ? 'Ninguna coincide.' : 'Todavía no hay etiquetas.'}</p>
          )}
        </section>
      </div>
    </NewsAdminPage>
  )
}

function CategoryForm({ category, total = 0, onClose, onDone }) {
  const [form, setForm] = useState({ name: category.name || '', kind: category.kind, slug: category.slug || '' })
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const isNew = !category.id

  async function run(task, message) {
    setBusy(true)
    setError('')
    try {
      await task()
      onDone(message)
    } catch (e) {
      setError(e.message)
      setBusy(false)
    }
  }

  function submit(event) {
    event.preventDefault()
    const { slug, ...rest } = form
    const payload = slug.trim() ? { ...rest, slug: slug.trim() } : rest
    if (isNew) run(() => createCategory({ ...payload, showOnHome: form.kind === 'principal' }), 'Agregada.')
    else run(() => updateCategory(category.id, { ...payload, expectedUpdatedAt: category.updatedAt }), 'Cambios guardados.')
  }

  return (
    <Modal open onClose={onClose} loading={busy} title={isNew ? 'Agregar' : `Editar «${category.name}»`}>
      <form className="na na-stack" onSubmit={submit}>
        <label className="na-label">
          Nombre
          <input
            className="na-input"
            required
            autoFocus
            maxLength={60}
            value={form.name}
            onChange={(event) => setForm({ ...form, name: event.target.value })}
          />
        </label>
        <div className="na-seg na-seg--full" role="group" aria-label="Tipo">
          {[
            ['principal', 'Categoría principal'],
            ['tag', 'Etiqueta'],
          ].map(([kind, label]) => (
            <button key={kind} type="button" aria-pressed={form.kind === kind} onClick={() => setForm({ ...form, kind })}>
              {label}
            </button>
          ))}
        </div>
        {!isNew ? (
          <label className="na-label">
            Dirección en el sitio
            <input className="na-input" value={form.slug} onChange={(event) => setForm({ ...form, slug: event.target.value })} />
          </label>
        ) : null}
        {error ? (
          <p className="na-error" role="alert">
            {error}
          </p>
        ) : null}
        <div className="na-toolbar">
          {isNew ? (
            <span />
          ) : total ? (
            <p className="na-hint">La usan {notes(total)}.</p>
          ) : (
            <button
              type="button"
              className="na-btn na-btn--danger"
              disabled={busy}
              onClick={() => run(() => deleteCategory(category.id), 'Eliminada.')}
            >
              Eliminar
            </button>
          )}
          <Button type="submit" className="min-h-11" disabled={busy}>
            {busy ? 'Guardando…' : 'Guardar'}
          </Button>
        </div>
      </form>
    </Modal>
  )
}
