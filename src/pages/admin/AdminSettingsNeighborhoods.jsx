import { useCallback, useEffect, useMemo, useState } from 'react'
import { AdminFloatingSaveBar } from '../../components/admin/AdminFloatingSaveBar.jsx'
import { AdminPageShell } from '../../components/admin/AdminPageShell.jsx'
import { MiniMap } from '../../components/map/MiniMap.jsx'
import { Button } from '../../components/ui/Button.jsx'
import { ConfirmDialog } from '../../components/ui/ConfirmDialog.jsx'
import { Modal } from '../../components/ui/Modal.jsx'
import { Toast } from '../../components/ui/Toast.jsx'
import { formErrorClass, inputClass, labelClass } from '../../components/ui/formStyles.js'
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

function snapshotOf(form) {
  return JSON.stringify({
    neighborhoods: form.neighborhoods,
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
  const [query, setQuery] = useState('')
  const [editing, setEditing] = useState(null)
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
        works: form.works || [],
        healthHours: form.healthHours || [],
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

  function confirmDelete() {
    if (!deleteTarget) return
    setForm((p) => ({
      ...p,
      neighborhoods: p.neighborhoods.filter((x) => x.id !== deleteTarget.id),
    }))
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
        reserveSpace={false}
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

      <AdminPageShell
        showBackLink={false}
        eyebrow=""
        title="Barrios"
        subtitle="Clic en una fila para editar. Lo vacío no se publica."
        variant="plain"
        fillViewport
        actions={
          <div className="flex flex-nowrap items-center gap-2">
            <label className="sr-only" htmlFor="barrios-search">
              Buscar barrio
            </label>
            <input
              id="barrios-search"
              className={`${inputClass} h-11 w-56 max-w-none flex-none sm:w-64`}
              placeholder="Buscar por nombre…"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
            <Button type="button" className="h-11 shrink-0 whitespace-nowrap" onClick={() => setEditing(emptyBarrio())}>
              Nuevo barrio
            </Button>
          </div>
        }
      >
        {!isApiConfigured() ? (
          <div className="mb-2 shrink-0 rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900">
            Esta sección necesita el backend encendido para guardar.
          </div>
        ) : null}
        {error ? (
          <p className={`${formErrorClass} mb-2 shrink-0`} role="alert">
            {error}
          </p>
        ) : null}

        {loading ? (
          <p className="text-sm text-slate-500">Cargando barrios…</p>
        ) : filteredNeighborhoods.length === 0 ? (
          <div className="flex min-h-0 flex-1 items-center justify-center rounded-2xl border border-dashed border-slate-300 bg-white px-6 text-center">
            <div>
              <p className="text-base font-semibold text-slate-900">Todavía no hay barrios</p>
              <p className="mt-1 text-sm text-slate-500">
                Cargá el primero para que aparezca en el selector del inicio.
              </p>
            </div>
          </div>
        ) : (
          <div className="flex min-h-0 flex-1 flex-col overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-sm">
            <div className="min-h-0 flex-1 overflow-auto">
              <table className="w-full min-w-[720px] text-left text-sm">
                <thead className="sticky top-0 z-10 bg-slate-50/95 backdrop-blur-sm">
                  <tr className="border-b border-slate-200 text-xs font-bold uppercase tracking-wide text-slate-500">
                    <th className="px-4 py-3">Barrio</th>
                    <th className="px-4 py-3">Recolección</th>
                    <th className="px-4 py-3">Avisos</th>
                    <th className="px-4 py-3">Ubicación</th>
                    <th className="w-24 px-4 py-3">Orden</th>
                    <th className="w-28 px-4 py-3 text-right">
                      <span className="sr-only">Acciones</span>
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {filteredNeighborhoods.map((n) => (
                    <tr
                      key={n.id}
                      tabIndex={0}
                      className="cursor-pointer border-b border-slate-100 transition-colors last:border-0 hover:bg-sky-50/70 focus:bg-sky-50 focus:outline-none"
                      onClick={() => setEditing({ ...n })}
                      onKeyDown={(event) => {
                        if (event.key === 'Enter' || event.key === ' ') {
                          event.preventDefault()
                          setEditing({ ...n })
                        }
                      }}
                    >
                      <td className="px-4 py-3 align-middle">
                        <p className="font-semibold text-slate-900">{n.name}</p>
                        <p className="text-xs font-medium text-slate-400">
                          {n.slug}
                          {n.featured ? ' · destacado' : ''}
                        </p>
                      </td>
                      <td className="px-4 py-3 align-middle text-slate-600">
                        {hasWasteSchedule(n.waste)
                          ? `${formatWasteDays(n.waste.days)}${n.waste.time ? ` · ${n.waste.time}` : ''}`
                          : 'Sin horario'}
                      </td>
                      <td className="px-4 py-3 align-middle text-slate-600">
                        {(n.alerts || []).length
                          ? `${n.alerts.length} aviso${n.alerts.length === 1 ? '' : 's'}`
                          : 'Sin avisos'}
                      </td>
                      <td className="px-4 py-3 align-middle tabular-nums text-slate-500">
                        {n.lat}, {n.lng}
                      </td>
                      <td className="px-4 py-3 align-middle tabular-nums text-slate-600">
                        {n.sortOrder}
                      </td>
                      <td className="px-4 py-3 text-right align-middle">
                        <Button
                          type="button"
                          variant="outline"
                          className="px-3! py-1.5! text-xs!"
                          onClick={(event) => {
                            event.stopPropagation()
                            setDeleteTarget({ id: n.id, label: n.name })
                          }}
                        >
                          Quitar
                        </Button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </AdminPageShell>
    </>
  )
}
