import { useCallback, useEffect, useState } from 'react'
import { AdminPageShell } from '../../components/admin/AdminPageShell.jsx'
import { SingleImageUploadField } from '../../components/admin/SingleImageUploadField.jsx'
import { Button } from '../../components/ui/Button.jsx'
import { Toast } from '../../components/ui/Toast.jsx'
import { formErrorClass, inputClass, labelClass, textareaClass } from '../../components/ui/formStyles.js'
import { useContentEditorConcurrencyConflict } from '../../hooks/useContentEditorConcurrencyConflict.jsx'
import {
  DEFAULT_NEIGHBORHOODS_CONTENT,
  WEEKDAYS,
  mergeNeighborhoodsContent,
} from '../../data/neighborhoodsContent.js'
import {
  fetchNeighborhoodsContent,
  updateNeighborhoodsContent,
} from '../../services/neighborhoodsService.js'
import { isApiConfigured } from '../../utils/apiConfig.js'

function emptyBarrio() {
  return {
    id: '',
    slug: '',
    name: '',
    lat: '',
    lng: '',
    featured: false,
    sortOrder: 0,
    waste: { days: [], time: '', note: '' },
    alerts: [],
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

export function AdminSettingsNeighborhoods() {
  const [form, setForm] = useState(() => mergeNeighborhoodsContent(DEFAULT_NEIGHBORHOODS_CONTENT, {}))
  const [contentUpdatedAt, setContentUpdatedAt] = useState(null)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [toast, setToast] = useState(null)
  const [editing, setEditing] = useState(null)
  const [workDraft, setWorkDraft] = useState(null)

  const dismissToast = useCallback(() => setToast(null), [])

  const loadFromServer = useCallback(async () => {
    const remote = await fetchNeighborhoodsContent()
    setForm(mergeNeighborhoodsContent(DEFAULT_NEIGHBORHOODS_CONTENT, remote || {}))
    setContentUpdatedAt(remote?.updatedAt || null)
    setError('')
  }, [])

  const buildPayload = useCallback(
    (forceOverwrite = false) => ({
      expectedUpdatedAt: contentUpdatedAt,
      forceOverwrite,
      neighborhoods: form.neighborhoods,
      works: form.works,
      healthHours: form.healthHours,
    }),
    [contentUpdatedAt, form],
  )

  const persistContent = useCallback(
    async ({ forceOverwrite = false } = {}) => {
      const saved = await updateNeighborhoodsContent(buildPayload(forceOverwrite))
      setForm(mergeNeighborhoodsContent(DEFAULT_NEIGHBORHOODS_CONTENT, saved || {}))
      setContentUpdatedAt(saved?.updatedAt || null)
      setError('')
      setToast({ type: 'success', message: 'Barrios y obras actualizados.' })
    },
    [buildPayload],
  )

  const { conflictDialog, handleConflict } = useContentEditorConcurrencyConflict({
    reloadFromServer: loadFromServer,
    persistContent,
    entityLabel: 'los barrios del inicio',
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

  async function handleSubmit(event) {
    event.preventDefault()
    if (!isApiConfigured()) {
      setToast({ type: 'error', message: 'No hay conexión con el backend.' })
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

  function saveBarrio() {
    if (!editing?.name) return
    setForm((prev) => {
      const list = [...prev.neighborhoods]
      const idx = list.findIndex((n) => n.id === editing.id)
      const item = {
        ...editing,
        lat: Number(editing.lat) || 0,
        lng: Number(editing.lng) || 0,
        sortOrder: Number(editing.sortOrder) || 0,
      }
      if (idx >= 0) list[idx] = item
      else list.push({ ...item, id: item.slug || `barrio-${list.length + 1}` })
      return { ...prev, neighborhoods: list }
    })
    setEditing(null)
  }

  function saveWork() {
    if (!workDraft?.title) return
    setForm((prev) => {
      const list = [...prev.works]
      const idx = list.findIndex((w) => w.id === workDraft.id)
      const item = { ...workDraft, progress: Number(workDraft.progress) || 0 }
      if (idx >= 0) list[idx] = item
      else list.push({ ...item, id: `obra-${Date.now()}` })
      return { ...prev, works: list }
    })
    setWorkDraft(null)
  }

  return (
    <>
      {toast ? <Toast type={toast.type} message={toast.message} onClose={dismissToast} /> : null}
      {conflictDialog}
      <AdminPageShell
        showBackLink={false}
        eyebrow="Configuración"
        title="Barrios y obras"
        subtitle="Listado de barrios para Mi Trancas: coordenadas, recolección, avisos de corte y obras vinculadas. Lo que no esté cargado no se muestra en el portal."
        maxWidthClass="max-w-5xl"
        variant="plain"
      >
        {!isApiConfigured() ? (
          <div className="mb-4 rounded-2xl border border-amber-200 bg-amber-50 px-5 py-4 text-sm text-amber-900">
            Esta sección requiere backend para guardar.
          </div>
        ) : null}
        {error ? <p className={`${formErrorClass} mb-4`}>{error}</p> : null}

        <form onSubmit={handleSubmit} className="space-y-8">
          <section className="rounded-2xl border border-slate-200 bg-white p-5">
            <div className="flex items-center justify-between gap-3">
              <h2 className="text-base font-semibold">Barrios</h2>
              <Button type="button" variant="secondary" onClick={() => setEditing(emptyBarrio())}>
                Agregar barrio
              </Button>
            </div>
            <ul className="mt-4 divide-y divide-slate-100">
              {form.neighborhoods.map((n) => (
                <li key={n.id} className="flex flex-wrap items-center justify-between gap-2 py-3">
                  <div>
                    <p className="font-semibold text-slate-900">{n.name}</p>
                    <p className="text-xs text-slate-500">
                      {n.slug} · {n.lat}, {n.lng}
                      {n.featured ? ' · destacado' : ''}
                    </p>
                  </div>
                  <div className="flex gap-2">
                    <Button type="button" variant="secondary" onClick={() => setEditing({ ...n })}>
                      Editar
                    </Button>
                    <Button
                      type="button"
                      variant="secondary"
                      onClick={() =>
                        setForm((p) => ({
                          ...p,
                          neighborhoods: p.neighborhoods.filter((x) => x.id !== n.id),
                        }))
                      }
                    >
                      Quitar
                    </Button>
                  </div>
                </li>
              ))}
            </ul>
          </section>

          {editing ? (
            <section className="rounded-2xl border border-sky-200 bg-sky-50/40 p-5">
              <h3 className="text-base font-semibold">Editar barrio</h3>
              <div className="mt-4 grid gap-3 sm:grid-cols-2">
                <label className={labelClass}>
                  Nombre
                  <input
                    className={inputClass}
                    value={editing.name}
                    onChange={(e) => setEditing((p) => ({ ...p, name: e.target.value }))}
                  />
                </label>
                <label className={labelClass}>
                  Slug
                  <input
                    className={inputClass}
                    value={editing.slug}
                    onChange={(e) => setEditing((p) => ({ ...p, slug: e.target.value }))}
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
                  Nota recolección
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
                        <label
                          key={d.value}
                          className={`inline-flex min-h-11 items-center rounded-full border px-3 text-sm font-semibold ${
                            on ? 'border-sky-300 bg-sky-100' : 'border-slate-200 bg-white'
                          }`}
                        >
                          <input
                            type="checkbox"
                            className="mr-2"
                            checked={on}
                            onChange={() =>
                              setEditing((p) => {
                                const days = new Set(p.waste?.days || [])
                                if (days.has(d.value)) days.delete(d.value)
                                else days.add(d.value)
                                return { ...p, waste: { ...p.waste, days: [...days] } }
                              })
                            }
                          />
                          {d.short}
                        </label>
                      )
                    })}
                  </div>
                </fieldset>
                <label className="flex items-center gap-2 text-sm font-semibold sm:col-span-2">
                  <input
                    type="checkbox"
                    checked={editing.featured === true}
                    onChange={(e) => setEditing((p) => ({ ...p, featured: e.target.checked }))}
                  />
                  Chip destacado
                </label>
              </div>
              <div className="mt-4">
                <p className="text-sm font-medium text-slate-700">Avisos de corte</p>
                {(editing.alerts || []).map((alert, idx) => (
                  <div key={alert.id || idx} className="mt-2 grid gap-2 sm:grid-cols-2">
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
                    <input
                      className={inputClass}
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
                  </div>
                ))}
                <Button
                  type="button"
                  variant="secondary"
                  className="mt-2"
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
              <div className="mt-4 flex gap-2">
                <Button type="button" onClick={saveBarrio}>
                  Aplicar barrio
                </Button>
                <Button type="button" variant="secondary" onClick={() => setEditing(null)}>
                  Cancelar
                </Button>
              </div>
            </section>
          ) : null}

          <section className="rounded-2xl border border-slate-200 bg-white p-5">
            <div className="flex items-center justify-between gap-3">
              <h2 className="text-base font-semibold">Obras (también para «Obras en marcha»)</h2>
              <Button type="button" variant="secondary" onClick={() => setWorkDraft(emptyWork())}>
                Agregar obra
              </Button>
            </div>
            <ul className="mt-4 divide-y divide-slate-100">
              {form.works.map((w) => (
                <li key={w.id} className="flex flex-wrap items-center justify-between gap-2 py-3">
                  <div>
                    <p className="font-semibold">{w.title}</p>
                    <p className="text-xs text-slate-500">
                      {w.status} · {w.progress}% · {w.neighborhoodIds.join(', ') || 'todo el municipio'}
                    </p>
                  </div>
                  <div className="flex gap-2">
                    <Button type="button" variant="secondary" onClick={() => setWorkDraft({ ...w })}>
                      Editar
                    </Button>
                    <Button
                      type="button"
                      variant="secondary"
                      onClick={() =>
                        setForm((p) => ({ ...p, works: p.works.filter((x) => x.id !== w.id) }))
                      }
                    >
                      Quitar
                    </Button>
                  </div>
                </li>
              ))}
            </ul>
          </section>

          {workDraft ? (
            <section className="rounded-2xl border border-sky-200 bg-sky-50/40 p-5">
              <h3 className="text-base font-semibold">Editar obra</h3>
              <div className="mt-4 grid gap-3 sm:grid-cols-2">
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
                    <option value="en_obra">En obra</option>
                    <option value="planificada">Planificada</option>
                    <option value="finalizada">Finalizada</option>
                  </select>
                </label>
                <fieldset className="sm:col-span-2">
                  <legend className="text-sm font-medium text-slate-700">Barrios (vacío = municipal)</legend>
                  <div className="mt-2 flex flex-wrap gap-2">
                    {form.neighborhoods.map((n) => {
                      const on = workDraft.neighborhoodIds.includes(n.id)
                      return (
                        <label
                          key={n.id}
                          className={`inline-flex min-h-11 items-center rounded-full border px-3 text-sm ${
                            on ? 'border-sky-300 bg-sky-100' : 'border-slate-200 bg-white'
                          }`}
                        >
                          <input
                            type="checkbox"
                            className="mr-2"
                            checked={on}
                            onChange={() =>
                              setWorkDraft((p) => {
                                const ids = new Set(p.neighborhoodIds)
                                if (ids.has(n.id)) ids.delete(n.id)
                                else ids.add(n.id)
                                return { ...p, neighborhoodIds: [...ids] }
                              })
                            }
                          />
                          {n.name}
                        </label>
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
              <div className="mt-4 flex gap-2">
                <Button type="button" onClick={saveWork}>
                  Aplicar obra
                </Button>
                <Button type="button" variant="secondary" onClick={() => setWorkDraft(null)}>
                  Cancelar
                </Button>
              </div>
            </section>
          ) : null}

          <section className="rounded-2xl border border-slate-200 bg-white p-5">
            <h2 className="text-base font-semibold">Horarios de salud (opcional)</h2>
            <p className="mt-1 text-sm text-slate-500">
              Asociá un punto del mapa (id, p. ej. hospital) con horario. Sin esto, la tarjeta de salud no muestra Abierto/Cerrado.
            </p>
            {(form.healthHours || []).map((row, idx) => (
              <div key={row.pointId || idx} className="mt-3 grid gap-2 sm:grid-cols-4">
                <input
                  className={inputClass}
                  placeholder="id del punto"
                  value={row.pointId}
                  onChange={(e) =>
                    setForm((p) => ({
                      ...p,
                      healthHours: p.healthHours.map((h, i) =>
                        i === idx ? { ...h, pointId: e.target.value } : h,
                      ),
                    }))
                  }
                />
                <input
                  className={inputClass}
                  placeholder="Abre 08:00"
                  value={row.open}
                  onChange={(e) =>
                    setForm((p) => ({
                      ...p,
                      healthHours: p.healthHours.map((h, i) =>
                        i === idx ? { ...h, open: e.target.value } : h,
                      ),
                    }))
                  }
                />
                <input
                  className={inputClass}
                  placeholder="Cierra 20:00"
                  value={row.close}
                  onChange={(e) =>
                    setForm((p) => ({
                      ...p,
                      healthHours: p.healthHours.map((h, i) =>
                        i === idx ? { ...h, close: e.target.value } : h,
                      ),
                    }))
                  }
                />
                <Button
                  type="button"
                  variant="secondary"
                  onClick={() =>
                    setForm((p) => ({
                      ...p,
                      healthHours: p.healthHours.filter((_, i) => i !== idx),
                    }))
                  }
                >
                  Quitar
                </Button>
              </div>
            ))}
            <Button
              type="button"
              variant="secondary"
              className="mt-3"
              onClick={() =>
                setForm((p) => ({
                  ...p,
                  healthHours: [...(p.healthHours || []), { pointId: 'hospital', open: '', close: '', days: [] }],
                }))
              }
            >
              Agregar horario
            </Button>
          </section>

          <div className="flex justify-end">
            <Button type="submit" disabled={saving || loading}>
              {saving ? 'Guardando…' : 'Guardar cambios'}
            </Button>
          </div>
        </form>
      </AdminPageShell>
    </>
  )
}
