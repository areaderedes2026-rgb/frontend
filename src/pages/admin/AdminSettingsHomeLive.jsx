import { useCallback, useEffect, useState } from 'react'
import { AdminPageShell } from '../../components/admin/AdminPageShell.jsx'
import { Button } from '../../components/ui/Button.jsx'
import { Toast } from '../../components/ui/Toast.jsx'
import { formErrorClass, inputClass, labelClass } from '../../components/ui/formStyles.js'
import { useContentEditorConcurrencyConflict } from '../../hooks/useContentEditorConcurrencyConflict.jsx'
import { DEFAULT_HOME_LIVE_CONTENT, mergeHomeLiveContent } from '../../data/homeLiveContent.js'
import { fetchHomeLiveContent, updateHomeLiveContent } from '../../services/homeLiveService.js'
import { isApiConfigured } from '../../utils/apiConfig.js'

function cleanText(value) {
  return String(value || '').trim()
}

export function AdminSettingsHomeLive() {
  const [form, setForm] = useState(() => mergeHomeLiveContent(DEFAULT_HOME_LIVE_CONTENT, {}))
  const [contentUpdatedAt, setContentUpdatedAt] = useState(null)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [toast, setToast] = useState(null)

  const dismissToast = useCallback(() => setToast(null), [])

  const loadFromServer = useCallback(async () => {
    const remote = await fetchHomeLiveContent()
    setForm(mergeHomeLiveContent(DEFAULT_HOME_LIVE_CONTENT, remote || {}))
    setContentUpdatedAt(remote?.updatedAt || null)
    setError('')
  }, [])

  const buildPayload = useCallback(
    (forceOverwrite = false) => ({
      expectedUpdatedAt: contentUpdatedAt,
      forceOverwrite,
      headlineLine1: cleanText(form.headlineLine1),
      headlineLine2: cleanText(form.headlineLine2),
      assistantPlaceholder: cleanText(form.assistantPlaceholder),
      assistantPlaceholderMobile: cleanText(form.assistantPlaceholderMobile),
      chips: (form.chips || []).map((chip, idx) => ({
        id: cleanText(chip.id) || `chip-${idx + 1}`,
        label: cleanText(chip.label),
        href: cleanText(chip.href),
      })),
      pharmacy: {
        enabled: form.pharmacy.enabled === true,
        name: cleanText(form.pharmacy.name),
        hours: cleanText(form.pharmacy.hours),
        note: cleanText(form.pharmacy.note),
      },
      waste: {
        enabled: form.waste.enabled === true,
        zone: cleanText(form.waste.zone),
        time: cleanText(form.waste.time),
        note: cleanText(form.waste.note),
      },
      radio: {
        enabled: form.radio.enabled !== false,
        label: cleanText(form.radio.label),
        subtitle: cleanText(form.radio.subtitle),
        streamUrl: cleanText(form.radio.streamUrl),
        pageUrl: cleanText(form.radio.pageUrl),
      },
    }),
    [contentUpdatedAt, form],
  )

  const persistContent = useCallback(
    async ({ forceOverwrite = false } = {}) => {
      const saved = await updateHomeLiveContent(buildPayload(forceOverwrite))
      setForm(mergeHomeLiveContent(DEFAULT_HOME_LIVE_CONTENT, saved || {}))
      setContentUpdatedAt(saved?.updatedAt || null)
      setError('')
      setToast({ type: 'success', message: 'Panel en vivo del inicio actualizado.' })
    },
    [buildPayload],
  )

  const { conflictDialog, handleConflict } = useContentEditorConcurrencyConflict({
    reloadFromServer: loadFromServer,
    persistContent,
    entityLabel: 'el panel en vivo del inicio',
    onReloadSuccess: () =>
      setToast({ type: 'success', message: 'Se cargó la última versión del servidor.' }),
    onReloadError: (e) =>
      setToast({ type: 'error', message: e.message || 'No se pudo recargar el contenido.' }),
    onForceSaveError: (e) => {
      const message = e.message || 'No se pudo guardar el panel en vivo.'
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
        if (!cancelled) setError(e.message || 'No se pudo cargar el panel en vivo.')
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
      setToast({ type: 'error', message: 'No hay conexión disponible con el backend.' })
      return
    }
    setSaving(true)
    setError('')
    try {
      await persistContent()
    } catch (e) {
      if (handleConflict(e)) return
      const message = e.message || 'No se pudo guardar el panel en vivo.'
      setError(message)
      setToast({ type: 'error', message })
    } finally {
      setSaving(false)
    }
  }

  function patchChip(index, field, value) {
    setForm((prev) => ({
      ...prev,
      chips: prev.chips.map((chip, i) => (i === index ? { ...chip, [field]: value } : chip)),
    }))
  }

  function addChip() {
    setForm((prev) => ({
      ...prev,
      chips: [...prev.chips, { id: `chip-${prev.chips.length + 1}`, label: '', href: '' }].slice(0, 8),
    }))
  }

  function removeChip(index) {
    setForm((prev) => ({
      ...prev,
      chips: prev.chips.filter((_, i) => i !== index),
    }))
  }

  return (
    <>
      {toast ? <Toast type={toast.type} message={toast.message} onClose={dismissToast} /> : null}
      {conflictDialog}
      <AdminPageShell
        showBackLink={false}
        eyebrow="Configuración"
        title="Inicio en vivo"
        subtitle="Textos del hero, sugerencias del asistente, farmacia de turno, recolección y radio municipal. Si farmacia o recolección no están habilitadas o no tienen datos, no se muestran en el portal."
        maxWidthClass="max-w-4xl"
        variant="plain"
      >
        {!isApiConfigured() ? (
          <div className="mb-4 rounded-2xl border border-amber-200 bg-amber-50 px-5 py-4 text-sm text-amber-900">
            Esta sección requiere conexión activa con el backend para guardar cambios.
          </div>
        ) : null}
        {error ? <p className={`${formErrorClass} mb-4`}>{error}</p> : null}

        <form onSubmit={handleSubmit} className="space-y-8">
          <section className="rounded-2xl border border-slate-200 bg-white p-5">
            <h2 className="text-base font-semibold text-slate-900">Titular y asistente</h2>
            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              <label className={labelClass}>
                Línea 1
                <input
                  className={inputClass}
                  value={form.headlineLine1}
                  onChange={(e) => setForm((p) => ({ ...p, headlineLine1: e.target.value }))}
                  disabled={loading}
                />
              </label>
              <label className={labelClass}>
                Línea 2
                <input
                  className={inputClass}
                  value={form.headlineLine2}
                  onChange={(e) => setForm((p) => ({ ...p, headlineLine2: e.target.value }))}
                  disabled={loading}
                />
              </label>
              <label className={`${labelClass} sm:col-span-2`}>
                Placeholder escritorio
                <input
                  className={inputClass}
                  value={form.assistantPlaceholder}
                  onChange={(e) => setForm((p) => ({ ...p, assistantPlaceholder: e.target.value }))}
                  disabled={loading}
                />
              </label>
              <label className={`${labelClass} sm:col-span-2`}>
                Placeholder celular
                <input
                  className={inputClass}
                  value={form.assistantPlaceholderMobile}
                  onChange={(e) => setForm((p) => ({ ...p, assistantPlaceholderMobile: e.target.value }))}
                  disabled={loading}
                />
              </label>
            </div>
          </section>

          <section className="rounded-2xl border border-slate-200 bg-white p-5">
            <div className="flex items-center justify-between gap-3">
              <h2 className="text-base font-semibold text-slate-900">Chips de sugerencia</h2>
              <Button type="button" variant="secondary" onClick={addChip} disabled={form.chips.length >= 8}>
                Agregar
              </Button>
            </div>
            <div className="mt-4 space-y-3">
              {form.chips.map((chip, index) => (
                <div key={chip.id || index} className="grid gap-2 sm:grid-cols-[1fr_1fr_auto]">
                  <input
                    className={inputClass}
                    placeholder="Texto"
                    value={chip.label}
                    onChange={(e) => patchChip(index, 'label', e.target.value)}
                  />
                  <input
                    className={inputClass}
                    placeholder="Enlace (/services o #ahora-en-trancas)"
                    value={chip.href}
                    onChange={(e) => patchChip(index, 'href', e.target.value)}
                  />
                  <Button type="button" variant="secondary" onClick={() => removeChip(index)}>
                    Quitar
                  </Button>
                </div>
              ))}
            </div>
          </section>

          <section className="rounded-2xl border border-slate-200 bg-white p-5">
            <label className="flex items-center gap-2 text-sm font-semibold text-slate-900">
              <input
                type="checkbox"
                checked={form.pharmacy.enabled === true}
                onChange={(e) =>
                  setForm((p) => ({ ...p, pharmacy: { ...p.pharmacy, enabled: e.target.checked } }))
                }
              />
              Mostrar farmacia de turno
            </label>
            <p className="mt-1 text-sm text-slate-500">Si no hay nombre, la fila no aparece aunque esté marcada.</p>
            <div className="mt-4 grid gap-4 sm:grid-cols-3">
              <label className={labelClass}>
                Nombre
                <input
                  className={inputClass}
                  value={form.pharmacy.name}
                  onChange={(e) => setForm((p) => ({ ...p, pharmacy: { ...p.pharmacy, name: e.target.value } }))}
                />
              </label>
              <label className={labelClass}>
                Horario
                <input
                  className={inputClass}
                  value={form.pharmacy.hours}
                  placeholder="hasta 08:00"
                  onChange={(e) => setForm((p) => ({ ...p, pharmacy: { ...p.pharmacy, hours: e.target.value } }))}
                />
              </label>
              <label className={labelClass}>
                Nota
                <input
                  className={inputClass}
                  value={form.pharmacy.note}
                  onChange={(e) => setForm((p) => ({ ...p, pharmacy: { ...p.pharmacy, note: e.target.value } }))}
                />
              </label>
            </div>
          </section>

          <section className="rounded-2xl border border-slate-200 bg-white p-5">
            <label className="flex items-center gap-2 text-sm font-semibold text-slate-900">
              <input
                type="checkbox"
                checked={form.waste.enabled === true}
                onChange={(e) =>
                  setForm((p) => ({ ...p, waste: { ...p.waste, enabled: e.target.checked } }))
                }
              />
              Mostrar recolección
            </label>
            <div className="mt-4 grid gap-4 sm:grid-cols-3">
              <label className={labelClass}>
                Zona
                <input
                  className={inputClass}
                  value={form.waste.zone}
                  onChange={(e) => setForm((p) => ({ ...p, waste: { ...p.waste, zone: e.target.value } }))}
                />
              </label>
              <label className={labelClass}>
                Horario
                <input
                  className={inputClass}
                  value={form.waste.time}
                  placeholder="21 hs"
                  onChange={(e) => setForm((p) => ({ ...p, waste: { ...p.waste, time: e.target.value } }))}
                />
              </label>
              <label className={labelClass}>
                Nota
                <input
                  className={inputClass}
                  value={form.waste.note}
                  onChange={(e) => setForm((p) => ({ ...p, waste: { ...p.waste, note: e.target.value } }))}
                />
              </label>
            </div>
          </section>

          <section className="rounded-2xl border border-slate-200 bg-white p-5">
            <label className="flex items-center gap-2 text-sm font-semibold text-slate-900">
              <input
                type="checkbox"
                checked={form.radio.enabled !== false}
                onChange={(e) =>
                  setForm((p) => ({ ...p, radio: { ...p.radio, enabled: e.target.checked } }))
                }
              />
              Mostrar radio municipal
            </label>
            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              <label className={labelClass}>
                Nombre
                <input
                  className={inputClass}
                  value={form.radio.label}
                  onChange={(e) => setForm((p) => ({ ...p, radio: { ...p.radio, label: e.target.value } }))}
                />
              </label>
              <label className={labelClass}>
                Subtítulo
                <input
                  className={inputClass}
                  value={form.radio.subtitle}
                  onChange={(e) => setForm((p) => ({ ...p, radio: { ...p.radio, subtitle: e.target.value } }))}
                />
              </label>
              <label className={`${labelClass} sm:col-span-2`}>
                URL del stream (vacío = el botón abre la página)
                <input
                  className={inputClass}
                  value={form.radio.streamUrl}
                  placeholder="https://…"
                  onChange={(e) => setForm((p) => ({ ...p, radio: { ...p.radio, streamUrl: e.target.value } }))}
                />
              </label>
              <label className={`${labelClass} sm:col-span-2`}>
                Página de la radio
                <input
                  className={inputClass}
                  value={form.radio.pageUrl}
                  placeholder="https://…"
                  onChange={(e) => setForm((p) => ({ ...p, radio: { ...p.radio, pageUrl: e.target.value } }))}
                />
              </label>
            </div>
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
