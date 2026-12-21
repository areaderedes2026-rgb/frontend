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
        ...form.pharmacy,
        enabled: false,
        name: cleanText(form.pharmacy?.name),
        hours: cleanText(form.pharmacy?.hours),
        note: cleanText(form.pharmacy?.note),
      },
      waste: {
        ...form.waste,
        enabled: false,
        zone: cleanText(form.waste?.zone),
        time: cleanText(form.waste?.time),
        note: cleanText(form.waste?.note),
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
      setToast({ type: 'success', message: 'Radio del inicio actualizada.' })
    },
    [buildPayload],
  )

  const { conflictDialog, handleConflict } = useContentEditorConcurrencyConflict({
    reloadFromServer: loadFromServer,
    persistContent,
    entityLabel: 'la radio del inicio',
    onReloadSuccess: () =>
      setToast({ type: 'success', message: 'Se cargó la última versión del servidor.' }),
    onReloadError: (e) =>
      setToast({ type: 'error', message: e.message || 'No se pudo recargar el contenido.' }),
    onForceSaveError: (e) => {
      const message = e.message || 'No se pudo guardar la radio.'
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
        if (!cancelled) setError(e.message || 'No se pudo cargar la radio.')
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
      const message = e.message || 'No se pudo guardar la radio.'
      setError(message)
      setToast({ type: 'error', message })
    } finally {
      setSaving(false)
    }
  }

  return (
    <>
      {toast ? <Toast variant={toast.type} message={toast.message} onDismiss={dismissToast} /> : null}
      {conflictDialog}
      <AdminPageShell
        showBackLink={false}
        eyebrow="Configuración"
        title="Ahora en vivo"
        subtitle="Nombre, stream y página de la radio municipal del panel «Ahora en Trancas». El titular y la foto se editan en Portada. La recolección se carga por barrio."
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
                  disabled={loading || saving}
                  onChange={(e) => setForm((p) => ({ ...p, radio: { ...p.radio, label: e.target.value } }))}
                />
              </label>
              <label className={labelClass}>
                Subtítulo
                <input
                  className={inputClass}
                  value={form.radio.subtitle}
                  disabled={loading || saving}
                  onChange={(e) => setForm((p) => ({ ...p, radio: { ...p.radio, subtitle: e.target.value } }))}
                />
              </label>
              <label className={`${labelClass} sm:col-span-2`}>
                URL del stream (vacío = el botón abre la página)
                <input
                  className={inputClass}
                  value={form.radio.streamUrl}
                  placeholder="https://…"
                  disabled={loading || saving}
                  onChange={(e) => setForm((p) => ({ ...p, radio: { ...p.radio, streamUrl: e.target.value } }))}
                />
              </label>
              <label className={`${labelClass} sm:col-span-2`}>
                Página de la radio
                <input
                  className={inputClass}
                  value={form.radio.pageUrl}
                  placeholder="https://…"
                  disabled={loading || saving}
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
