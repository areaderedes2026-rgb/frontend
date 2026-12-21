import { useCallback, useEffect, useMemo, useState } from 'react'
import { AdminFloatingSaveBar } from '../../components/admin/AdminFloatingSaveBar.jsx'
import { AdminPageShell } from '../../components/admin/AdminPageShell.jsx'
import { SingleImageUploadField } from '../../components/admin/SingleImageUploadField.jsx'
import { MiniMap } from '../../components/map/MiniMap.jsx'
import { Button } from '../../components/ui/Button.jsx'
import { ConfirmDialog } from '../../components/ui/ConfirmDialog.jsx'
import { Modal } from '../../components/ui/Modal.jsx'
import { Toast } from '../../components/ui/Toast.jsx'
import { formErrorClass, inputClass, labelClass, textareaClass } from '../../components/ui/formStyles.js'
import { useContentEditorConcurrencyConflict } from '../../hooks/useContentEditorConcurrencyConflict.jsx'
import {
  DEFAULT_NEIGHBORHOODS_CONTENT,
  WEEKDAYS,
  formatWasteDays,
  hasWasteSchedule,
  mergeNeighborhoodsContent,
} from '../../data/neighborhoodsContent.js'
import {
  fetchNeighborhoodsContent,
  updateNeighborhoodsContent,
} from '../../services/neighborhoodsService.js'
import { isApiConfigured } from '../../utils/apiConfig.js'

const TABS = [
  { id: 'barrios', label: 'Barrios' },
  { id: 'obras', label: 'Obras de respaldo' },
  { id: 'salud', label: 'Horarios de salud' },
]

const WORK_STATUS = [
  { value: 'en_obra', label: 'En obra' },
  { value: 'planificada', label: 'Planificada' },
  { value: 'finalizada', label: 'Finalizada' },
]

function slugify(value) {
  return String(value || '')
    .trim()
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
    .slice(0, 80)
}

function emptyBarrio() {
  return {
    id: '',
    slug: '',
    name: '',
    lat: -26.2308,
    lng: -65.2805,
    featured: true,
    sortOrder: 0,
    waste: { days: [], time: '', note: '' },
    alerts: [],
    _slugManual: false,
  }
}

function emptyWork() {
  return {
    id: '',
    title: '',
    summary: '',
    neighborhoodIds: [],
    progress: 0,
    status: 'en_obra',
    startDate: '',
    endDate: '',
    imageUrl: '',
  }
}

function emptyHealthHour() {
  return { pointId: '', open: '08:00', close: '20:00', days: [1, 2, 3, 4, 5] }
}

function snapshotOf(form) {
  return JSON.stringify({
    neighborhoods: form.neighborhoods,
    works: form.works,
    healthHours: form.healthHours,
  })
}

function toggleDay(days, value) {
  const set = new Set(days || [])
  if (set.has(value)) set.delete(value)
  else set.add(value)
  return [...set].sort((a, b) => a - b)
}

export function AdminSettingsNeighborhoods() {
  const [form, setForm] = useState(() => mergeNeighborhoodsContent(DEFAULT_NEIGHBORHOODS_CONTENT, {}))
  const [savedSnapshot, setSavedSnapshot] = useState(() =>
    snapshotOf(mergeNeighborhoodsContent(DEFAULT_NEIGHBORHOODS_CONTENT, {})),
  )
  const [contentUpdatedAt, setContentUpdatedAt] = useState(null)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [toast, setToast] = useState(null)
  const [tab, setTab] = useState('barrios')
  const [query, setQuery] = useState('')
  const [editing, setEditing] = useState(null)
  const [workDraft, setWorkDraft] = useState(null)
  const [healthDraft, setHealthDraft] = useState(null)
  const [healthIndex, setHealthIndex] = useState(-1)
  const [deleteTarget, setDeleteTarget] = useState(null)

  const dismissToast = useCallback(() => setToast(null), [])
  const dirty = snapshotOf(form) !== savedSnapshot

  const filteredNeighborhoods = useMemo(() => {
    const q = query.trim().toLowerCase()
    const list = [...(form.neighborhoods || [])].sort((a, b) => a.sortOrder - b.sortOrder)
    if (!q) return list
    return list.filter(
      (n) =>
        n.name.toLowerCase().includes(q) ||
        n.slug.toLowerCase().includes(q),
    )
  }, [form.neighborhoods, query])

  const loadFromServer = useCallback(async () => {
    const remote = await fetchNeighborhoodsContent()
    const next = mergeNeighborhoodsContent(DEFAULT_NEIGHBORHOODS_CONTENT, remote || {})
    setForm(next)
    setSavedSnapshot(snapshotOf(next))
    setContentUpdatedAt(remote?.updatedAt || null)
    setError('')
  }, [])

  const persistContent = useCallback(
    async ({ forceOverwrite = false } = {}) => {
      const saved = await updateNeighborhoodsContent({
        expectedUpdatedAt: contentUpdatedAt,
        forceOverwrite,
        neighborhoods: form.neighborhoods,
        works: form.works,
        healthHours: form.healthHours,
      })
      const next = mergeNeighborhoodsContent(DEFAULT_NEIGHBORHOODS_CONTENT, saved || {})
      setForm(next)
      setSavedSnapshot(snapshotOf(next))
      setContentUpdatedAt(saved?.updatedAt || null)
      setError('')
      setToast({ type: 'success', message: 'Barrios publicados. Ya se ven en el sitio.' })
    },
    [contentUpdatedAt, form],
  )

  const { conflictDialog, handleConflict } = useContentEditorConcurrencyConflict({
    reloadFromServer: loadFromServer,
    persistContent,
    entityLabel: 'los barrios',
    onReloadSuccess: () =>
      setToast({ type: 'success', message: 'Se cargó la última versión del servidor.' }),
    onReloadError: (e) =>
      setToast({ type: 'error', message: e.message || 'No se pudo recargar el contenido.' }),
    onForceSaveError: (e) => {
      const message = e.message || 'No se pudo guardar.'
      setError(message)
      setToast({ type: 'error', message })
    },
  })

  useEffect(() => {
    if (!isApiConfigured()) {
      setLoading(false)
      return
    }
    let cancelled = false
    async function load() {
      setLoading(true)
      try {
        await loadFromServer()
      } catch (e) {
        if (!cancelled) setError(e.message || 'No se pudieron cargar los barrios.')
      } finally {
        if (!cancelled) setLoading(false)
      }
    }
    void load()
    return () => {
      cancelled = true
    }
  }, [loadFromServer])

  async function handleSave() {
    if (!isApiConfigured()) {
      setToast({ type: 'error', message: 'No hay conexión con el backend para guardar.' })
      return
    }
    setSaving(true)
    setError('')
    try {
      await persistContent()
    } catch (e) {
      if (handleConflict(e)) return
      const message = e.message || 'No se pudo guardar.'
      setError(message)
      setToast({ type: 'error', message })
    } finally {
      setSaving(false)
    }
  }

  function applyBarrio() {
    const name = String(editing?.name || '').trim()
    if (!name) {
      setToast({ type: 'error', message: 'El barrio necesita un nombre.' })
      return
    }
    const slug = slugify(editing.slug || name) || `barrio-${Date.now()}`
    const item = {
      id: editing.id || slug,
      slug,
      name,
      lat: Number(editing.lat) || 0,
      lng: Number(editing.lng) || 0,
      featured: editing.featured === true,
      sortOrder: Number(editing.sortOrder) || 0,
      waste: {
        days: editing.waste?.days || [],
        time: String(editing.waste?.time || '').trim(),
        note: String(editing.waste?.note || '').trim(),
      },
      alerts: (editing.alerts || [])
        .map((alert, idx) => ({
          id: alert.id || `aviso-${idx + 1}`,
          title: String(alert.title || '').trim(),
          detail: String(alert.detail || '').trim(),
          startAt: alert.startAt || '',
          endAt: alert.endAt || '',
        }))
        .filter((alert) => alert.title),
    }
    setForm((prev) => {
      const list = [...prev.neighborhoods]
      const idx = list.findIndex((n) => n.id === item.id)
      if (idx >= 0) list[idx] = item
      else list.push(item)
      return { ...prev, neighborhoods: list }
    })
    setEditing(null)
    setToast({ type: 'success', message: 'Barrio aplicado al borrador. Guardá para publicarlo.' })
  }

  function applyWork() {
    const title = String(workDraft?.title || '').trim()
    if (!title) {
      setToast({ type: 'error', message: 'La obra necesita un título.' })
      return
    }
    const item = {
      ...workDraft,
      id: workDraft.id || `obra-${Date.now()}`,
      title,
      progress: Math.min(100, Math.max(0, Number(workDraft.progress) || 0)),
    }
    setForm((prev) => {
      const list = [...prev.works]
      const idx = list.findIndex((w) => w.id === item.id)
      if (idx >= 0) list[idx] = item
      else list.push(item)
      return { ...prev, works: list }
    })
    setWorkDraft(null)
    setToast({ type: 'success', message: 'Obra aplicada al borrador. Guardá para publicarla.' })
  }

  function applyHealth() {
    const pointId = String(healthDraft?.pointId || '').trim()
    if (!pointId) {
      setToast({ type: 'error', message: 'Indicá el id del punto del mapa.' })
      return
    }
    const item = { ...healthDraft, pointId }
    setForm((prev) => {
      const list = [...(prev.healthHours || [])]
      if (healthIndex >= 0) list[healthIndex] = item
      else list.push(item)
      return { ...prev, healthHours: list }
    })
    setHealthDraft(null)
    setHealthIndex(-1)
    setToast({ type: 'success', message: 'Horario aplicado al borrador. Guardá para publicarlo.' })
  }

  function confirmDelete() {
    if (!deleteTarget) return
    if (deleteTarget.kind === 'barrio') {
      setForm((p) => ({
        ...p,
        neighborhoods: p.neighborhoods.filter((x) => x.id !== deleteTarget.id),
        works: p.works.map((w) => ({
          ...w,
          neighborhoodIds: (w.neighborhoodIds || []).filter((id) => id !== deleteTarget.id),
        })),
      }))
    } else if (deleteTarget.kind === 'obra') {
      setForm((p) => ({ ...p, works: p.works.filter((x) => x.id !== deleteTarget.id) }))
    } else if (deleteTarget.kind === 'salud') {
      setForm((p) => ({
        ...p,
        healthHours: p.healthHours.filter((_, i) => i !== deleteTarget.index),
      }))
    }
    setDeleteTarget(null)
    setToast({ type: 'success', message: 'Quitado del borrador. Guardá para publicar el cambio.' })
  }

  return (
    <>
      {toast ? <Toast variant={toast.type} message={toast.message} onDismiss={dismissToast} /> : null}
      {conflictDialog}
      <AdminFloatingSaveBar
        open={dirty}
        title="Hay cambios en barrios"
        message="Guardá para publicarlos en Mi Trancas y en el panel de ahora."
        saving={saving}
        disabled={loading || !isApiConfigured()}
        onSave={() => void handleSave()}
      />
      <ConfirmDialog
        open={deleteTarget != null}
        onClose={() => {
          if (!saving) setDeleteTarget(null)
        }}
        title="¿Quitar del listado?"
        description={
          deleteTarget ? (
            <>
              Se va a quitar{' '}
              <span className="font-semibold text-slate-900">«{deleteTarget.label}»</span> del
              borrador. El cambio se publica al guardar.
            </>
          ) : null
        }
        confirmLabel="Quitar"
        cancelLabel="Cancelar"
        loading={false}
        onConfirm={confirmDelete}
        variant="danger"
      />

      <Modal
        open={Boolean(editing)}
        onClose={() => setEditing(null)}
        size="wide"
        title={editing?.id ? `Editar ${editing.name || 'barrio'}` : 'Nuevo barrio'}
        description="Nombre, ubicación, recolección y avisos. Lo que no esté cargado no se muestra en el portal."
        footer={
          <div className="flex flex-wrap justify-end gap-2">
            <Button type="button" variant="outline" onClick={() => setEditing(null)}>
              Cancelar
            </Button>
            <Button type="button" onClick={applyBarrio}>
              Aplicar al borrador
            </Button>
          </div>
        }
      >
        {editing ? (
          <div className="grid gap-6 min-[900px]:grid-cols-[minmax(0,1fr)_minmax(280px,0.85fr)]">
            <div className="grid gap-4 sm:grid-cols-2">
              <label className={`${labelClass} sm:col-span-2`}>
                Nombre
                <input
                  className={inputClass}
                  value={editing.name}
                  onChange={(e) =>
                    setEditing((p) => ({
                      ...p,
                      name: e.target.value,
                      slug: p._slugManual ? p.slug : slugify(e.target.value),
                    }))
                  }
                />
              </label>
              <label className={labelClass}>
                Identificador (slug)
                <input
                  className={inputClass}
                  value={editing.slug}
                  onChange={(e) => setEditing((p) => ({ ...p, slug: e.target.value, _slugManual: true }))}
                />
              </label>
              <label className={labelClass}>
                Orden
                <input
                  className={inputClass}
                  type="number"
                  min="0"
                  value={editing.sortOrder}
                  onChange={(e) => setEditing((p) => ({ ...p, sortOrder: e.target.value }))}
                />
              </label>
              <label className={labelClass}>
                Latitud
                <input
                  className={inputClass}
                  value={editing.lat}
                  onChange={(e) => setEditing((p) => ({ ...p, lat: e.target.value }))}
                />
              </label>
              <label className={labelClass}>
                Longitud
                <input
                  className={inputClass}
                  value={editing.lng}
                  onChange={(e) => setEditing((p) => ({ ...p, lng: e.target.value }))}
                />
              </label>
              <label className="flex items-center gap-2 text-sm font-semibold text-slate-900 sm:col-span-2">
                <input
                  type="checkbox"
                  checked={editing.featured === true}
                  onChange={(e) => setEditing((p) => ({ ...p, featured: e.target.checked }))}
                />
                Destacado en el selector de barrio
              </label>
              <label className={labelClass}>
                Horario de recolección
                <input
                  className={inputClass}
                  placeholder="21:00"
                  value={editing.waste?.time || ''}
                  onChange={(e) =>
                    setEditing((p) => ({ ...p, waste: { ...p.waste, time: e.target.value } }))
                  }
                />
              </label>
              <label className={labelClass}>
                Nota de recolección
                <input
                  className={inputClass}
                  value={editing.waste?.note || ''}
                  onChange={(e) =>
                    setEditing((p) => ({ ...p, waste: { ...p.waste, note: e.target.value } }))
                  }
                />
              </label>
              <fieldset className="sm:col-span-2">
                <legend className="text-sm font-medium text-slate-700">Días de recolección</legend>
                <div className="mt-2 flex flex-wrap gap-2">
                  {WEEKDAYS.map((d) => {
                    const on = (editing.waste?.days || []).includes(d.value)
                    return (
                      <button
                        key={d.value}
                        type="button"
                        className={`min-h-10 rounded-full border px-3 text-sm font-semibold ${
                          on
                            ? 'border-sky-400 bg-sky-100 text-sky-900'
                            : 'border-slate-200 bg-white text-slate-600'
                        }`}
                        onClick={() =>
                          setEditing((p) => ({
                            ...p,
                            waste: { ...p.waste, days: toggleDay(p.waste?.days, d.value) },
                          }))
                        }
                      >
                        {d.label}
                      </button>
                    )
                  })}
                </div>
              </fieldset>
            </div>
            <div>
              <p className="mb-2 text-sm font-semibold text-slate-900">Ubicación en el mapa</p>
              <p className="mb-3 text-xs text-slate-500">Hacé clic o arrastrá el pin para ajustar.</p>
              <MiniMap
                lat={editing.lat}
                lng={editing.lng}
                icon="home"
                className="h-64 w-full"
                onPick={(lat, lng) => setEditing((p) => ({ ...p, lat, lng }))}
                draggable
                onDrag={(lat, lng) => setEditing((p) => ({ ...p, lat, lng }))}
              />
            </div>
            <div className="sm:col-span-2 min-[900px]:col-span-2">
              <div className="flex items-center justify-between gap-2">
                <p className="text-sm font-semibold text-slate-900">Avisos al barrio</p>
                <Button
                  type="button"
                  variant="outline"
                  onClick={() =>
                    setEditing((p) => ({
                      ...p,
                      alerts: [
                        ...(p.alerts || []),
                        { id: `aviso-${Date.now()}`, title: '', detail: '', startAt: '', endAt: '' },
                      ],
                    }))
                  }
                >
                  Agregar aviso
                </Button>
              </div>
              {(editing.alerts || []).length === 0 ? (
                <p className="mt-2 text-sm text-slate-500">Sin avisos. Solo se muestran si tienen título.</p>
              ) : (
                <div className="mt-3 space-y-3">
                  {(editing.alerts || []).map((alert, idx) => (
                    <div
                      key={alert.id || idx}
                      className="grid gap-2 rounded-2xl border border-slate-200 bg-slate-50/70 p-3 sm:grid-cols-2"
                    >
                      <input
                        className={inputClass}
                        placeholder="Título"
                        value={alert.title}
                        onChange={(e) =>
                          setEditing((p) => ({
                            ...p,
                            alerts: p.alerts.map((a, i) =>
                              i === idx ? { ...a, title: e.target.value } : a,
                            ),
                          }))
                        }
                      />
                      <input
                        className={inputClass}
                        placeholder="Detalle"
                        value={alert.detail}
                        onChange={(e) =>
                          setEditing((p) => ({
                            ...p,
                            alerts: p.alerts.map((a, i) =>
                              i === idx ? { ...a, detail: e.target.value } : a,
                            ),
                          }))
                        }
                      />
                      <input
                        className={inputClass}
                        type="datetime-local"
                        value={alert.startAt}
                        onChange={(e) =>
                          setEditing((p) => ({
                            ...p,
                            alerts: p.alerts.map((a, i) =>
                              i === idx ? { ...a, startAt: e.target.value } : a,
                            ),
                          }))
                        }
                      />
                      <div className="flex gap-2">
                        <input
                          className={`${inputClass} flex-1`}
                          type="datetime-local"
                          value={alert.endAt}
                          onChange={(e) =>
                            setEditing((p) => ({
                              ...p,
                              alerts: p.alerts.map((a, i) =>
                                i === idx ? { ...a, endAt: e.target.value } : a,
                              ),
                            }))
                          }
                        />
                        <Button
                          type="button"
                          variant="outline"
                          onClick={() =>
                            setEditing((p) => ({
                              ...p,
                              alerts: p.alerts.filter((_, i) => i !== idx),
                            }))
                          }
                        >
                          Quitar
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        ) : null}
      </Modal>

      <Modal
        open={Boolean(workDraft)}
        onClose={() => setWorkDraft(null)}
        size="wide"
        title={workDraft?.id ? 'Editar obra de respaldo' : 'Nueva obra de respaldo'}
        description="Estas obras se usan si el módulo Obras no tiene una para ese barrio."
        footer={
          <div className="flex flex-wrap justify-end gap-2">
            <Button type="button" variant="outline" onClick={() => setWorkDraft(null)}>
              Cancelar
            </Button>
            <Button type="button" onClick={applyWork}>
              Aplicar al borrador
            </Button>
          </div>
        }
      >
        {workDraft ? (
          <div className="grid gap-4 sm:grid-cols-2">
            <label className={`${labelClass} sm:col-span-2`}>
              Título
              <input
                className={inputClass}
                value={workDraft.title}
                onChange={(e) => setWorkDraft((p) => ({ ...p, title: e.target.value }))}
              />
            </label>
            <label className={`${labelClass} sm:col-span-2`}>
              Resumen
              <textarea
                className={textareaClass}
                rows={3}
                value={workDraft.summary}
                onChange={(e) => setWorkDraft((p) => ({ ...p, summary: e.target.value }))}
              />
            </label>
            <label className={labelClass}>
              Avance %
              <input
                className={inputClass}
                type="number"
                min="0"
                max="100"
                value={workDraft.progress}
                onChange={(e) => setWorkDraft((p) => ({ ...p, progress: e.target.value }))}
              />
            </label>
            <label className={labelClass}>
              Estado
              <select
                className={inputClass}
                value={workDraft.status}
                onChange={(e) => setWorkDraft((p) => ({ ...p, status: e.target.value }))}
              >
                {WORK_STATUS.map((s) => (
                  <option key={s.value} value={s.value}>
                    {s.label}
                  </option>
                ))}
              </select>
            </label>
            <label className={labelClass}>
              Inicio
              <input
                className={inputClass}
                type="date"
                value={workDraft.startDate}
                onChange={(e) => setWorkDraft((p) => ({ ...p, startDate: e.target.value }))}
              />
            </label>
            <label className={labelClass}>
              Fin
              <input
                className={inputClass}
                type="date"
                value={workDraft.endDate}
                onChange={(e) => setWorkDraft((p) => ({ ...p, endDate: e.target.value }))}
              />
            </label>
            <fieldset className="sm:col-span-2">
              <legend className="text-sm font-medium text-slate-700">
                Barrios (vacío = todo el municipio)
              </legend>
              <div className="mt-2 flex flex-wrap gap-2">
                {form.neighborhoods.map((n) => {
                  const on = workDraft.neighborhoodIds.includes(n.id)
                  return (
                    <button
                      key={n.id}
                      type="button"
                      className={`min-h-10 rounded-full border px-3 text-sm font-semibold ${
                        on
                          ? 'border-sky-400 bg-sky-100 text-sky-900'
                          : 'border-slate-200 bg-white text-slate-600'
                      }`}
                      onClick={() =>
                        setWorkDraft((p) => {
                          const ids = new Set(p.neighborhoodIds)
                          if (ids.has(n.id)) ids.delete(n.id)
                          else ids.add(n.id)
                          return { ...p, neighborhoodIds: [...ids] }
                        })
                      }
                    >
                      {n.name}
                    </button>
                  )
                })}
              </div>
            </fieldset>
            <div className="sm:col-span-2">
              <SingleImageUploadField
                label="Imagen"
                value={workDraft.imageUrl}
                onChange={(url) => setWorkDraft((p) => ({ ...p, imageUrl: url }))}
              />
            </div>
          </div>
        ) : null}
      </Modal>

      <Modal
        open={Boolean(healthDraft)}
        onClose={() => {
          setHealthDraft(null)
          setHealthIndex(-1)
        }}
        title={healthIndex >= 0 ? 'Editar horario de salud' : 'Nuevo horario de salud'}
        description="Asociá un punto del mapa (por id) con horario de atención."
        footer={
          <div className="flex flex-wrap justify-end gap-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => {
                setHealthDraft(null)
                setHealthIndex(-1)
              }}
            >
              Cancelar
            </Button>
            <Button type="button" onClick={applyHealth}>
              Aplicar al borrador
            </Button>
          </div>
        }
      >
        {healthDraft ? (
          <div className="grid gap-4">
            <label className={labelClass}>
              Id del punto en el mapa
              <input
                className={inputClass}
                placeholder="hospital"
                value={healthDraft.pointId}
                onChange={(e) => setHealthDraft((p) => ({ ...p, pointId: e.target.value }))}
              />
            </label>
            <div className="grid gap-4 sm:grid-cols-2">
              <label className={labelClass}>
                Abre
                <input
                  className={inputClass}
                  type="time"
                  value={healthDraft.open}
                  onChange={(e) => setHealthDraft((p) => ({ ...p, open: e.target.value }))}
                />
              </label>
              <label className={labelClass}>
                Cierra
                <input
                  className={inputClass}
                  type="time"
                  value={healthDraft.close}
                  onChange={(e) => setHealthDraft((p) => ({ ...p, close: e.target.value }))}
                />
              </label>
            </div>
            <fieldset>
              <legend className="text-sm font-medium text-slate-700">Días</legend>
              <div className="mt-2 flex flex-wrap gap-2">
                {WEEKDAYS.map((d) => {
                  const on = (healthDraft.days || []).includes(d.value)
                  return (
                    <button
                      key={d.value}
                      type="button"
                      className={`min-h-10 rounded-full border px-3 text-sm font-semibold ${
                        on
                          ? 'border-sky-400 bg-sky-100 text-sky-900'
                          : 'border-slate-200 bg-white text-slate-600'
                      }`}
                      onClick={() =>
                        setHealthDraft((p) => ({ ...p, days: toggleDay(p.days, d.value) }))
                      }
                    >
                      {d.label}
                    </button>
                  )
                })}
              </div>
            </fieldset>
          </div>
        ) : null}
      </Modal>

      <AdminPageShell
        showBackLink={false}
        eyebrow="Inicio del sitio"
        title="Barrios"
        subtitle="Configurá localidades para Mi Trancas: mapa, recolección, avisos y datos de respaldo. Lo vacío no se publica."
        maxWidthClass="max-w-[88rem]"
        variant="plain"
      >
        {!isApiConfigured() ? (
          <div className="mb-4 rounded-2xl border border-amber-200 bg-amber-50 px-5 py-4 text-sm text-amber-900">
            Esta sección necesita el backend encendido para guardar.
          </div>
        ) : null}
        {error ? (
          <p className={`${formErrorClass} mb-4`} role="alert">
            {error}
          </p>
        ) : null}

        <div className={dirty ? 'pb-24' : ''}>
          <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
            <div className="flex rounded-full border border-slate-200 bg-white p-1 text-xs font-semibold">
              {TABS.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  className={`min-h-9 rounded-full px-3 ${
                    tab === item.id ? 'bg-slate-900 text-white' : 'text-slate-600'
                  }`}
                  onClick={() => setTab(item.id)}
                >
                  {item.label}
                </button>
              ))}
            </div>
            {tab === 'barrios' ? (
              <Button type="button" onClick={() => setEditing(emptyBarrio())}>
                Nuevo barrio
              </Button>
            ) : null}
            {tab === 'obras' ? (
              <Button type="button" onClick={() => setWorkDraft(emptyWork())}>
                Nueva obra
              </Button>
            ) : null}
            {tab === 'salud' ? (
              <Button
                type="button"
                onClick={() => {
                  setHealthIndex(-1)
                  setHealthDraft(emptyHealthHour())
                }}
              >
                Nuevo horario
              </Button>
            ) : null}
          </div>

          {tab === 'barrios' ? (
            <>
              <div className="mb-4">
                <label className="sr-only" htmlFor="barrios-search">
                  Buscar barrio
                </label>
                <input
                  id="barrios-search"
                  className={`${inputClass} max-w-md`}
                  placeholder="Buscar por nombre…"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                />
              </div>
              {loading ? (
                <p className="text-sm text-slate-500">Cargando barrios…</p>
              ) : filteredNeighborhoods.length === 0 ? (
                <div className="rounded-3xl border border-dashed border-slate-300 bg-white px-6 py-16 text-center">
                  <p className="text-base font-semibold text-slate-900">Todavía no hay barrios</p>
                  <p className="mt-1 text-sm text-slate-500">
                    Cargá el primero para que aparezca en el selector del inicio.
                  </p>
                </div>
              ) : (
                <ul className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
                  {filteredNeighborhoods.map((n) => (
                    <li
                      key={n.id}
                      className="flex flex-col rounded-3xl border border-slate-200 bg-white p-5 shadow-sm"
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div>
                          <p className="text-lg font-semibold text-slate-900">{n.name}</p>
                          <p className="mt-0.5 text-xs font-medium uppercase tracking-wide text-slate-400">
                            {n.slug}
                            {n.featured ? ' · destacado' : ''}
                          </p>
                        </div>
                        <span className="rounded-full bg-slate-100 px-2.5 py-1 text-[11px] font-semibold text-slate-600">
                          #{n.sortOrder}
                        </span>
                      </div>
                      <p className="mt-3 text-sm text-slate-600">
                        {hasWasteSchedule(n.waste)
                          ? `Recolección ${formatWasteDays(n.waste.days)}${n.waste.time ? ` · ${n.waste.time}` : ''}`
                          : 'Sin horario de recolección'}
                      </p>
                      <p className="mt-1 text-sm text-slate-500">
                        {(n.alerts || []).length
                          ? `${n.alerts.length} aviso${n.alerts.length === 1 ? '' : 's'}`
                          : 'Sin avisos'}
                        {' · '}
                        {n.lat}, {n.lng}
                      </p>
                      <div className="mt-4 flex flex-wrap gap-2">
                        <Button type="button" variant="outline" onClick={() => setEditing({ ...n })}>
                          Editar
                        </Button>
                        <Button
                          type="button"
                          variant="outline"
                          onClick={() =>
                            setDeleteTarget({ kind: 'barrio', id: n.id, label: n.name })
                          }
                        >
                          Quitar
                        </Button>
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </>
          ) : null}

          {tab === 'obras' ? (
            <div>
              <p className="mb-4 max-w-2xl text-sm text-slate-500">
                El listado público de obras sale del módulo Obras. Acá solo cargás un respaldo por
                barrio para «Mi Trancas» cuando no hay una obra real vinculada.
              </p>
              {(form.works || []).length === 0 ? (
                <div className="rounded-3xl border border-dashed border-slate-300 bg-white px-6 py-16 text-center">
                  <p className="text-base font-semibold text-slate-900">Sin obras de respaldo</p>
                </div>
              ) : (
                <ul className="grid gap-4 sm:grid-cols-2">
                  {form.works.map((w) => (
                    <li
                      key={w.id}
                      className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm"
                    >
                      <p className="text-lg font-semibold text-slate-900">{w.title}</p>
                      <p className="mt-1 text-sm text-slate-500">
                        {WORK_STATUS.find((s) => s.value === w.status)?.label || w.status} ·{' '}
                        {w.progress}% ·{' '}
                        {w.neighborhoodIds.length
                          ? w.neighborhoodIds
                              .map((id) => form.neighborhoods.find((n) => n.id === id)?.name || id)
                              .join(', ')
                          : 'todo el municipio'}
                      </p>
                      <div className="mt-4 flex flex-wrap gap-2">
                        <Button type="button" variant="outline" onClick={() => setWorkDraft({ ...w })}>
                          Editar
                        </Button>
                        <Button
                          type="button"
                          variant="outline"
                          onClick={() =>
                            setDeleteTarget({ kind: 'obra', id: w.id, label: w.title })
                          }
                        >
                          Quitar
                        </Button>
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          ) : null}

          {tab === 'salud' ? (
            <div>
              <p className="mb-4 max-w-2xl text-sm text-slate-500">
                El id tiene que coincidir con un punto del mapa (por ejemplo hospital). Sin horario,
                la tarjeta de salud no muestra Abierto/Cerrado.
              </p>
              {(form.healthHours || []).length === 0 ? (
                <div className="rounded-3xl border border-dashed border-slate-300 bg-white px-6 py-16 text-center">
                  <p className="text-base font-semibold text-slate-900">Sin horarios de salud</p>
                </div>
              ) : (
                <ul className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
                  {form.healthHours.map((row, idx) => (
                    <li
                      key={`${row.pointId}-${idx}`}
                      className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm"
                    >
                      <p className="text-lg font-semibold text-slate-900">{row.pointId}</p>
                      <p className="mt-1 text-sm text-slate-500">
                        {row.open || '—'} a {row.close || '—'}
                        {row.days?.length
                          ? ` · ${formatWasteDays(row.days)}`
                          : ' · todos los días'}
                      </p>
                      <div className="mt-4 flex flex-wrap gap-2">
                        <Button
                          type="button"
                          variant="outline"
                          onClick={() => {
                            setHealthIndex(idx)
                            setHealthDraft({ ...row, days: row.days || [] })
                          }}
                        >
                          Editar
                        </Button>
                        <Button
                          type="button"
                          variant="outline"
                          onClick={() =>
                            setDeleteTarget({
                              kind: 'salud',
                              index: idx,
                              label: row.pointId || 'horario',
                            })
                          }
                        >
                          Quitar
                        </Button>
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          ) : null}
        </div>
      </AdminPageShell>
    </>
  )
}
