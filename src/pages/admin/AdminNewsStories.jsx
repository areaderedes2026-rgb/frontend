import { useCallback, useEffect, useMemo, useState } from 'react'
import { Button } from '../../components/ui/Button.jsx'
import { ConfirmDialog } from '../../components/ui/ConfirmDialog.jsx'
import { Modal } from '../../components/ui/Modal.jsx'
import { inputClass, labelClass } from '../../components/ui/formStyles.js'
import { NewsStories } from '../../components/city/NewsStories.jsx'
import { fetchCategories } from '../../services/categoriesService.js'
import {
  createStoryGroup,
  deleteStoryGroup,
  fetchAdminStoryGroups,
  reorderStoryGroups,
  updateStoryGroup,
} from '../../services/newsService.js'
import { useNewsList } from '../../hooks/useNewsList.js'
import { uploadMediaImage } from '../../services/mediaUploadService.js'
import { isApiConfigured } from '../../utils/apiConfig.js'

const emptyForm = {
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

export function AdminNewsStories() {
  const { items: news } = useNewsList({ admin: true })
  const [groups, setGroups] = useState([])
  const [categories, setCategories] = useState([])
  const [error, setError] = useState('')
  const [editing, setEditing] = useState(null)
  const [form, setForm] = useState(emptyForm)
  const [saving, setSaving] = useState(false)
  const [deleteId, setDeleteId] = useState(null)
  const [newsQuery, setNewsQuery] = useState('')

  const load = useCallback(async () => {
    if (!isApiConfigured()) return
    try {
      const [g, cats] = await Promise.all([fetchAdminStoryGroups(), fetchCategories()])
      setGroups(g)
      setCategories(cats)
      setError('')
    } catch (e) {
      setError(e.message || 'No se pudieron cargar las historias.')
    }
  }, [])

  useEffect(() => {
    load()
  }, [load])

  const previewGroups = useMemo(
    () => groups.filter((g) => g.isActive).slice(0, 8),
    [groups],
  )

  function openCreate() {
    setForm(emptyForm)
    setEditing('new')
  }

  function openEdit(row) {
    setForm({
      title: row.title || '',
      coverImageUrl: row.coverImageUrl || '',
      type: row.type || 'auto',
      itemCount: row.itemCount || 5,
      isActive: row.isActive !== false,
      startsAt: row.startsAt || '',
      endsAt: row.endsAt || '',
      categoryIds: row.categoryIds || [],
      newsIds: row.newsIds || [],
    })
    setEditing(row.id)
  }

  async function save(e) {
    e.preventDefault()
    if (form.title.trim().length < 1) return
    setSaving(true)
    try {
      const payload = {
        ...form,
        title: form.title.trim().slice(0, 12),
        itemCount: Number(form.itemCount),
      }
      if (editing === 'new') await createStoryGroup(payload)
      else await updateStoryGroup(editing, payload)
      setEditing(null)
      await load()
    } catch (err) {
      setError(err.message)
    } finally {
      setSaving(false)
    }
  }

  async function onDropReorder(from, to) {
    if (from === to) return
    const next = [...groups]
    const [moved] = next.splice(from, 1)
    next.splice(to, 0, moved)
    setGroups(next)
    try {
      await reorderStoryGroups(next.map((g) => g.id))
    } catch (err) {
      setError(err.message)
      load()
    }
  }

  const newsHits = news
    .filter((n) => {
      const q = newsQuery.trim().toLowerCase()
      if (!q) return true
      return `${n.title} ${n.category}`.toLowerCase().includes(q)
    })
    .slice(0, 12)

  return (
    <div className="flex min-h-0 flex-1 flex-col gap-3">
      <div className="flex shrink-0 flex-wrap items-center justify-between gap-2">
        <p className="text-sm text-slate-600">
          Círculos del inicio. Título de hasta 12 caracteres. Máximo 8 grupos vigentes.
        </p>
        <Button type="button" className="h-11 shrink-0" onClick={openCreate}>
          Nuevo grupo
        </Button>
      </div>

      {error ? (
        <p className="shrink-0 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">{error}</p>
      ) : null}

      <div className="shrink-0 overflow-hidden rounded-2xl border border-slate-200 bg-white px-4 py-3">
        <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-slate-500">Vista previa</p>
        {previewGroups.length ? (
          <NewsStories groups={previewGroups} />
        ) : (
          <p className="text-sm text-slate-500">
            Sin grupos activos. El inicio usará categorías principales con notas recientes.
          </p>
        )}
      </div>

      <div className="flex min-h-0 flex-1 flex-col overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-sm">
        {groups.length === 0 ? (
          <div className="flex flex-1 items-center justify-center px-6 text-center text-sm text-slate-500">
            Todavía no hay grupos. Creá el primero para el inicio.
          </div>
        ) : (
          <div className="min-h-0 flex-1 overflow-auto">
            <table className="w-full min-w-[640px] text-left text-sm">
              <thead className="sticky top-0 z-10 bg-slate-50/95 backdrop-blur-sm">
                <tr className="border-b border-slate-200 text-xs font-bold uppercase tracking-wide text-slate-500">
                  <th className="px-4 py-3">Grupo</th>
                  <th className="px-4 py-3">Tipo</th>
                  <th className="px-4 py-3">Estado</th>
                  <th className="px-4 py-3">Vigencia</th>
                  <th className="w-28 px-4 py-3 text-right">
                    <span className="sr-only">Acciones</span>
                  </th>
                </tr>
              </thead>
              <tbody>
                {groups.map((g, index) => (
                  <tr
                    key={g.id}
                    tabIndex={0}
                    draggable
                    onDragStart={(e) => e.dataTransfer.setData('text/plain', String(index))}
                    onDragOver={(e) => e.preventDefault()}
                    onDrop={(e) => {
                      e.preventDefault()
                      onDropReorder(Number(e.dataTransfer.getData('text/plain')), index)
                    }}
                    className="cursor-pointer border-b border-slate-100 last:border-0 hover:bg-sky-50/70 focus:bg-sky-50 focus:outline-none"
                    onClick={() => openEdit(g)}
                    onKeyDown={(event) => {
                      if (event.key === 'Enter' || event.key === ' ') {
                        event.preventDefault()
                        openEdit(g)
                      }
                    }}
                  >
                    <td className="px-4 py-3 align-middle font-semibold text-slate-900">{g.title}</td>
                    <td className="px-4 py-3 align-middle text-slate-600">
                      {g.type === 'manual' ? 'Manual' : 'Automático'}
                    </td>
                    <td className="px-4 py-3 align-middle text-slate-600">
                      {g.isActive ? 'Activo' : 'Inactivo'}
                    </td>
                    <td className="px-4 py-3 align-middle text-slate-500">
                      {g.startsAt || g.endsAt ? `${g.startsAt || '…'} → ${g.endsAt || '…'}` : 'Sin límite'}
                    </td>
                    <td className="px-4 py-3 text-right align-middle">
                      <Button
                        type="button"
                        variant="danger"
                        className="px-3! py-1.5! text-xs!"
                        onClick={(event) => {
                          event.stopPropagation()
                          setDeleteId(g.id)
                        }}
                      >
                        Borrar
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <Modal
        open={Boolean(editing)}
        onClose={() => setEditing(null)}
        size="wide"
        title={editing === 'new' ? 'Nuevo grupo' : 'Editar grupo'}
        description="Título corto, portada, vigencia y notas del círculo."
        footer={
          <div className="flex flex-wrap justify-end gap-2">
            <Button type="button" variant="outline" onClick={() => setEditing(null)}>
              Cancelar
            </Button>
            <Button type="submit" form="story-group-form" disabled={saving}>
              {saving ? 'Guardando…' : 'Guardar'}
            </Button>
          </div>
        }
      >
        {editing ? (
        <form id="story-group-form" onSubmit={save} className="space-y-4">
          <label className={labelClass}>
            Título corto ({form.title.length}/12)
            <input
              className={inputClass}
              maxLength={12}
              value={form.title}
              onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))}
              required
            />
          </label>
          <label className={labelClass}>
            Imagen de portada
            <input
              type="file"
              accept="image/*"
              onChange={async (e) => {
                const file = e.target.files?.[0]
                if (!file) return
                const url = await uploadMediaImage(file, 'cover')
                setForm((f) => ({ ...f, coverImageUrl: url }))
              }}
            />
          </label>
          <label className={labelClass}>
            Tipo
            <select
              className={inputClass}
              value={form.type}
              onChange={(e) => setForm((f) => ({ ...f, type: e.target.value }))}
            >
              <option value="auto">Automático por categoría/etiqueta</option>
              <option value="manual">Manual</option>
            </select>
          </label>
          <label className={labelClass}>
            Cantidad de notas (3 a 5)
            <input
              type="number"
              min={3}
              max={5}
              className={inputClass}
              value={form.itemCount}
              onChange={(e) => setForm((f) => ({ ...f, itemCount: e.target.value }))}
            />
          </label>
          <label className="flex items-center gap-2 text-sm font-semibold">
            <input
              type="checkbox"
              checked={form.isActive}
              onChange={(e) => setForm((f) => ({ ...f, isActive: e.target.checked }))}
            />
            Activo
          </label>
          <div className="grid gap-3 sm:grid-cols-2">
            <label className={labelClass}>
              Vigente desde
              <input
                type="date"
                className={inputClass}
                value={form.startsAt}
                onChange={(e) => setForm((f) => ({ ...f, startsAt: e.target.value }))}
              />
            </label>
            <label className={labelClass}>
              Vigente hasta
              <input
                type="date"
                className={inputClass}
                value={form.endsAt}
                onChange={(e) => setForm((f) => ({ ...f, endsAt: e.target.value }))}
              />
            </label>
          </div>
          {form.type === 'auto' ? (
            <fieldset>
              <legend className="mb-2 text-sm font-semibold">Categorías o etiquetas</legend>
              <div className="grid max-h-48 gap-1 overflow-auto rounded-xl border border-slate-200 p-2">
                {categories.map((c) => {
                  const checked = form.categoryIds.map(String).includes(String(c.id))
                  return (
                    <label key={c.id} className="flex min-h-11 items-center gap-2 text-sm">
                      <input
                        type="checkbox"
                        checked={checked}
                        onChange={() => {
                          setForm((f) => ({
                            ...f,
                            categoryIds: checked
                              ? f.categoryIds.filter((id) => String(id) !== String(c.id))
                              : [...f.categoryIds, c.id],
                          }))
                        }}
                      />
                      {c.name} <span className="text-xs text-slate-400">({c.kind === 'principal' ? 'principal' : 'etiqueta'})</span>
                    </label>
                  )
                })}
              </div>
            </fieldset>
          ) : (
            <div>
              <label className={labelClass}>
                Buscar notas
                <input
                  className={inputClass}
                  value={newsQuery}
                  onChange={(e) => setNewsQuery(e.target.value)}
                />
              </label>
              <ul className="mt-2 max-h-48 overflow-auto rounded-xl border border-slate-200">
                {newsHits.map((n) => {
                  const on = form.newsIds.map(String).includes(String(n.id))
                  return (
                    <li key={n.id}>
                      <button
                        type="button"
                        className={`flex min-h-11 w-full px-3 text-left text-sm ${on ? 'bg-sky-50 font-semibold' : ''}`}
                        onClick={() =>
                          setForm((f) => ({
                            ...f,
                            newsIds: on
                              ? f.newsIds.filter((id) => String(id) !== String(n.id))
                              : [...f.newsIds, n.id],
                          }))
                        }
                      >
                        {on ? '✓ ' : ''}
                        {n.title}
                      </button>
                    </li>
                  )
                })}
              </ul>
            </div>
          )}
        </form>
        ) : null}
      </Modal>

      <ConfirmDialog
        open={deleteId != null}
        onClose={() => setDeleteId(null)}
        title="¿Eliminar este grupo?"
        description="Deja de mostrarse en el inicio. Las noticias no se borran."
        confirmLabel="Eliminar"
        onConfirm={async () => {
          await deleteStoryGroup(deleteId)
          setDeleteId(null)
          load()
        }}
      />
    </div>
  )
}
