import { useCallback, useEffect, useMemo, useState } from 'react'
import { AdminPageShell } from '../../components/admin/AdminPageShell.jsx'
import { WorkCard } from '../../components/city/WorkCard.jsx'
import { Button } from '../../components/ui/Button.jsx'
import { ConfirmDialog } from '../../components/ui/ConfirmDialog.jsx'
import { inputClass, labelClass } from '../../components/ui/formStyles.js'
import { WORK_STATUSES, WORK_TYPES, workStatusLabel } from '../../data/worksCatalog.js'
import { useNeighborhood } from '../../context/NeighborhoodContext.jsx'
import { uploadMediaImage } from '../../services/mediaUploadService.js'
import {
  addWorkProgress,
  createWork,
  deleteWork,
  fetchAdminWorks,
  updateWork,
} from '../../services/worksService.js'
import { isApiConfigured } from '../../utils/apiConfig.js'

const empty = {
  title: '',
  description: '',
  status: 'planificada',
  progress: '',
  startDate: '',
  endDate: '',
  lat: '',
  lng: '',
  areaName: 'Secretaría de Obras y Servicios Públicos',
  workType: 'otra',
  imageUrl: '',
  galleryUrls: [],
  budget: '',
  fundingSource: '',
  locationLabel: '',
  isFeatured: false,
  isVisible: false,
  neighborhoodIds: [],
  newsIds: [],
}

export function AdminWorks() {
  const { neighborhoods } = useNeighborhood()
  const [items, setItems] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [statusFilter, setStatusFilter] = useState('all')
  const [barrioFilter, setBarrioFilter] = useState('all')
  const [editing, setEditing] = useState(null)
  const [form, setForm] = useState(empty)
  const [saving, setSaving] = useState(false)
  const [deleteId, setDeleteId] = useState(null)
  const [progressNote, setProgressNote] = useState('')
  const [progressValue, setProgressValue] = useState('')

  const load = useCallback(async () => {
    if (!isApiConfigured()) return
    setLoading(true)
    try {
      setItems(await fetchAdminWorks())
      setError('')
    } catch (e) {
      setError(e.message)
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    load()
  }, [load])

  const filtered = useMemo(
    () =>
      items.filter((w) => {
        if (statusFilter !== 'all' && w.status !== statusFilter) return false
        if (barrioFilter !== 'all' && !(w.neighborhoodIds || []).includes(barrioFilter)) return false
        return true
      }),
    [items, statusFilter, barrioFilter],
  )

  function openCreate() {
    setForm(empty)
    setEditing('new')
  }

  function openEdit(row) {
    setForm({
      ...empty,
      ...row,
      progress: row.progress ?? '',
      lat: row.lat ?? '',
      lng: row.lng ?? '',
      galleryUrls: row.galleryUrls || [],
      neighborhoodIds: row.neighborhoodIds || [],
      newsIds: (row.newsIds || []).map(String),
    })
    setEditing(row.id)
  }

  async function save(e) {
    e.preventDefault()
    setSaving(true)
    try {
      const payload = {
        ...form,
        progress: form.progress === '' ? null : Number(form.progress),
        lat: form.lat === '' ? null : Number(form.lat),
        lng: form.lng === '' ? null : Number(form.lng),
      }
      if (editing === 'new') await createWork(payload)
      else await updateWork(editing, payload)
      setEditing(null)
      await load()
    } catch (err) {
      setError(err.message)
    } finally {
      setSaving(false)
    }
  }

  async function saveProgress() {
    if (editing === 'new' || editing == null) return
    const item = await addWorkProgress(editing, {
      progress: progressValue === '' ? null : Number(progressValue),
      note: progressNote,
      occurredAt: new Date().toISOString().slice(0, 10),
    })
    setProgressNote('')
    setProgressValue('')
    setForm((f) => ({ ...f, progress: item.progress ?? '', updates: item.updates }))
    load()
  }

  return (
    <>
      <ConfirmDialog
        open={deleteId != null}
        onClose={() => setDeleteId(null)}
        title="¿Eliminar esta obra?"
        confirmLabel="Eliminar"
        onConfirm={async () => {
          await deleteWork(deleteId)
          setDeleteId(null)
          load()
        }}
      />
      <AdminPageShell
        showBackLink={false}
        eyebrow=""
        title="Obras"
        subtitle="Obras públicas visibles en el inicio y en /obras. Los borradores no se publican."
        maxWidthClass="max-w-6xl"
        variant="plain"
        actions={
          <Button type="button" onClick={openCreate}>
            Nueva obra
          </Button>
        }
      >
        {error ? (
          <p className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">{error}</p>
        ) : null}

        <div className="mb-4 flex flex-wrap gap-3">
          <select className={inputClass} value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
            <option value="all">Estado</option>
            {WORK_STATUSES.map((s) => (
              <option key={s.id} value={s.id}>
                {s.label}
              </option>
            ))}
          </select>
          <select className={inputClass} value={barrioFilter} onChange={(e) => setBarrioFilter(e.target.value)}>
            <option value="all">Barrio</option>
            {(neighborhoods || []).map((n) => (
              <option key={n.id} value={n.id}>
                {n.name}
              </option>
            ))}
          </select>
        </div>

        {loading ? (
          <p className="text-sm text-slate-500">Cargando…</p>
        ) : (
          <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50 text-xs uppercase text-slate-500">
                <tr>
                  <th className="px-4 py-3">Título</th>
                  <th className="px-4 py-3">Estado</th>
                  <th className="px-4 py-3">Visible</th>
                  <th className="px-4 py-3" />
                </tr>
              </thead>
              <tbody>
                {filtered.map((row) => (
                  <tr key={row.id} className="border-t border-slate-100">
                    <td className="px-4 py-3 font-semibold">{row.title}</td>
                    <td className="px-4 py-3">{workStatusLabel(row.status)}</td>
                    <td className="px-4 py-3">{row.isVisible ? 'Sí' : 'Borrador'}</td>
                    <td className="px-4 py-3 text-right">
                      <Button type="button" variant="secondary" className="mr-2 px-3! py-1.5! text-xs!" onClick={() => openEdit(row)}>
                        Editar
                      </Button>
                      <Button type="button" variant="danger" className="px-3! py-1.5! text-xs!" onClick={() => setDeleteId(row.id)}>
                        Borrar
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {editing ? (
          <form onSubmit={save} className="mt-6 grid gap-8 min-[1200px]:grid-cols-[1fr_320px]">
            <div className="space-y-4 rounded-2xl border border-slate-200 bg-white p-5">
              <label className={labelClass}>
                Título
                <input className={inputClass} value={form.title} onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))} required />
              </label>
              <label className={labelClass}>
                Descripción
                <textarea className={inputClass} rows={4} value={form.description} onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))} />
              </label>
              <div className="grid gap-3 sm:grid-cols-2">
                <label className={labelClass}>
                  Estado
                  <select className={inputClass} value={form.status} onChange={(e) => setForm((f) => ({ ...f, status: e.target.value }))}>
                    {WORK_STATUSES.map((s) => (
                      <option key={s.id} value={s.id}>
                        {s.label}
                      </option>
                    ))}
                  </select>
                </label>
                <label className={labelClass}>
                  Tipo
                  <select className={inputClass} value={form.workType} onChange={(e) => setForm((f) => ({ ...f, workType: e.target.value }))}>
                    {WORK_TYPES.map((s) => (
                      <option key={s.id} value={s.id}>
                        {s.label}
                      </option>
                    ))}
                  </select>
                </label>
                <label className={labelClass}>
                  % avance (vacío = sin barra)
                  <input className={inputClass} type="number" min={0} max={100} value={form.progress} onChange={(e) => setForm((f) => ({ ...f, progress: e.target.value }))} />
                </label>
                <label className={labelClass}>
                  Lugar / barrio (texto)
                  <input className={inputClass} value={form.locationLabel} onChange={(e) => setForm((f) => ({ ...f, locationLabel: e.target.value }))} />
                </label>
                <label className={labelClass}>
                  Inicio
                  <input type="date" className={inputClass} value={form.startDate || ''} onChange={(e) => setForm((f) => ({ ...f, startDate: e.target.value }))} />
                </label>
                <label className={labelClass}>
                  Fin estimado
                  <input type="date" className={inputClass} value={form.endDate || ''} onChange={(e) => setForm((f) => ({ ...f, endDate: e.target.value }))} />
                </label>
                <label className={labelClass}>
                  Lat
                  <input className={inputClass} value={form.lat} onChange={(e) => setForm((f) => ({ ...f, lat: e.target.value }))} />
                </label>
                <label className={labelClass}>
                  Lng
                  <input className={inputClass} value={form.lng} onChange={(e) => setForm((f) => ({ ...f, lng: e.target.value }))} />
                </label>
              </div>
              <label className={labelClass}>
                Área responsable
                <input className={inputClass} value={form.areaName} onChange={(e) => setForm((f) => ({ ...f, areaName: e.target.value }))} />
              </label>
              <label className={labelClass}>
                Imagen principal
                <input
                  type="file"
                  accept="image/*"
                  onChange={async (e) => {
                    const file = e.target.files?.[0]
                    if (!file) return
                    const url = await uploadMediaImage(file, 'cover')
                    setForm((f) => ({ ...f, imageUrl: url }))
                  }}
                />
              </label>
              <fieldset>
                <legend className="mb-2 text-sm font-semibold">Barrios</legend>
                <div className="grid gap-1 sm:grid-cols-2">
                  {(neighborhoods || []).map((n) => {
                    const on = form.neighborhoodIds.includes(n.id)
                    return (
                      <label key={n.id} className="flex min-h-11 items-center gap-2 text-sm">
                        <input
                          type="checkbox"
                          checked={on}
                          onChange={() =>
                            setForm((f) => ({
                              ...f,
                              neighborhoodIds: on
                                ? f.neighborhoodIds.filter((id) => id !== n.id)
                                : [...f.neighborhoodIds, n.id],
                            }))
                          }
                        />
                        {n.name}
                      </label>
                    )
                  })}
                </div>
              </fieldset>
              <label className="flex min-h-11 items-center gap-2 text-sm font-semibold">
                <input type="checkbox" checked={form.isFeatured} onChange={(e) => setForm((f) => ({ ...f, isFeatured: e.target.checked }))} />
                Destacada
              </label>
              <label className="flex min-h-11 items-center gap-2 text-sm font-semibold">
                <input type="checkbox" checked={form.isVisible} onChange={(e) => setForm((f) => ({ ...f, isVisible: e.target.checked }))} />
                Visible en el sitio
              </label>
              {editing !== 'new' ? (
                <div className="rounded-xl border border-slate-200 p-3">
                  <p className="text-sm font-semibold">Nuevo avance</p>
                  <div className="mt-2 grid gap-2 sm:grid-cols-[120px_1fr_auto]">
                    <input className={inputClass} placeholder="%" value={progressValue} onChange={(e) => setProgressValue(e.target.value)} />
                    <input className={inputClass} placeholder="Texto corto" value={progressNote} onChange={(e) => setProgressNote(e.target.value)} />
                    <Button type="button" onClick={saveProgress}>
                      Cargar
                    </Button>
                  </div>
                </div>
              ) : null}
              <div className="flex gap-2">
                <Button type="submit" disabled={saving}>
                  {saving ? 'Guardando…' : 'Guardar'}
                </Button>
                <Button type="button" variant="secondary" onClick={() => setEditing(null)}>
                  Cerrar
                </Button>
              </div>
            </div>
            <div>
              <p className="mb-2 text-xs font-semibold uppercase text-slate-500">Vista previa</p>
              <WorkCard
                preview
                work={{
                  ...form,
                  slug: 'preview',
                  progress: form.progress === '' ? null : Number(form.progress),
                }}
              />
            </div>
          </form>
        ) : null}
      </AdminPageShell>
    </>
  )
}
