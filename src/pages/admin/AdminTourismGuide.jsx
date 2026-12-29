import { useCallback, useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Plus, Trash2 } from 'lucide-react'
import { FlyerField } from '../../components/admin/events/FlyerField.jsx'
import { SortableList } from '../../components/admin/news/SortableList.jsx'
import { TourismAdminPage } from '../../components/admin/tourism/TourismAdminPage.jsx'
import { ConfirmDialog } from '../../components/ui/ConfirmDialog.jsx'
import { useContentEditorConcurrencyConflict } from '../../hooks/useContentEditorConcurrencyConflict.jsx'
import { useLoaded } from '../../hooks/useLoaded.js'
import { useUnsavedGuard } from '../../hooks/useUnsavedGuard.js'
import { fetchGuide, saveGuide } from '../../services/tourismService.js'
import { focusField } from '../../utils/newsEditorState.js'
import { EMPTY_ROUTE, guideProblem, guideToForm, guideToPayload } from '../../utils/tourismEditorState.js'

const MAX_ROUTES = 8

export function AdminTourismGuide() {
  const { data, loading, error, reload } = useLoaded(fetchGuide)
  if (!data) return <TourismAdminPage loading={loading} error={error} onRetry={reload} toast={null} onToastEnd={() => {}} />
  return <GuideForm saved={data} />
}

function GuideForm({ saved }) {
  const navigate = useNavigate()
  const [server, setServer] = useState(saved)
  const [base, setBase] = useState(() => guideToForm(saved))
  const [form, setForm] = useState(base)
  const [busy, setBusy] = useState(false)
  const [uploading, setUploading] = useState(false)
  const [leaving, setLeaving] = useState('')
  const [toast, setToast] = useState(null)

  const dirty = useMemo(() => JSON.stringify(form) !== JSON.stringify(base), [form, base])
  const patch = (next) => setForm((prev) => ({ ...prev, ...next }))
  const onContact = (key) => (event) => patch({ contact: { ...form.contact, [key]: event.target.value } })
  const onRoute = (id, key) => (event) =>
    patch({ itineraries: form.itineraries.map((item) => (item.id === id ? { ...item, [key]: event.target.value } : item)) })
  const notify = useCallback((variant, message) => setToast({ variant, message }), [])
  useUnsavedGuard(dirty || uploading, setLeaving)

  const loadServer = useCallback((next) => {
    setServer(next)
    setBase(guideToForm(next))
    setForm(guideToForm(next))
  }, [])

  const persist = useCallback(
    async ({ forceOverwrite = false } = {}) => {
      loadServer(await saveGuide({ ...guideToPayload(form), expectedUpdatedAt: server.updatedAt, forceOverwrite }))
      notify('success', 'Cambios guardados. Ya se ven en el sitio.')
    },
    [form, loadServer, notify, server],
  )

  const { conflictDialog, handleConflict } = useContentEditorConcurrencyConflict({
    reloadFromServer: async () => loadServer(await fetchGuide()),
    persistContent: persist,
    entityLabel: 'la guía',
    onReloadSuccess: () => notify('success', 'Se cargó la última versión.'),
    onReloadError: (error) => notify('error', error.message),
    onForceSaveError: (error) => notify('error', error.message),
  })

  async function save() {
    const problem = guideProblem(form)
    if (problem) {
      notify('error', problem.message)
      focusField(problem.id)
      return
    }
    setBusy(true)
    try {
      await persist()
    } catch (error) {
      if (!handleConflict(error)) notify('error', error.message)
    }
    setBusy(false)
  }

  function addRoute() {
    const id = `recorrido-${Date.now()}`
    patch({ itineraries: [...form.itineraries, { ...EMPTY_ROUTE, id }] })
    window.setTimeout(() => focusField(`tg-route-${form.itineraries.length}`))
  }

  return (
    <TourismAdminPage
      toast={toast}
      onToastEnd={setToast}
      action={
        <button type="button" className="na-btn na-btn--ink" disabled={busy || uploading || !dirty} onClick={save}>
          {busy ? 'Guardando…' : 'Guardar cambios'}
        </button>
      }
    >
      {conflictDialog}
      <ConfirmDialog
        open={Boolean(leaving)}
        onClose={() => setLeaving('')}
        title="Hay cambios sin guardar"
        description="Si salís ahora, se pierde lo que cargaste desde la última vez que guardaste."
        confirmLabel="Salir sin guardar"
        cancelLabel="Seguir editando"
        onConfirm={() => navigate(leaving)}
      />
      <fieldset className="na-editor" disabled={busy}>
        <div className="na-main">
          <section className="na-card">
            <h2>Recorridos sugeridos</h2>
            <p className="na-hint">Por ejemplo, «Un día en Trancas». Sin recorridos, esa parte no se muestra en el sitio.</p>
            {form.itineraries.length ? (
              <SortableList
                items={form.itineraries}
                getKey={(item) => item.id}
                getName={(item) => item.title || 'recorrido sin nombre'}
                onChange={(itineraries) => patch({ itineraries })}
              >
                {(item, i) => (
                  <>
                    <div className="na-route">
                      <label className="na-label">
                        Nombre
                        <input id={`tg-route-${i}`} className="na-input" maxLength={120} value={item.title} placeholder="Un día en Trancas" onChange={onRoute(item.id, 'title')} />
                      </label>
                      <label className="na-label">
                        Descripción (opcional)
                        <textarea className="na-input" rows={2} maxLength={600} value={item.description} onChange={onRoute(item.id, 'description')} />
                      </label>
                      <label className="na-label">
                        Paradas, una por renglón
                        <textarea id={`tg-stops-${i}`} className="na-input" rows={4} value={item.stops} placeholder={'Templo de Villa Vieja\nAlmuerzo en el centro'} onChange={onRoute(item.id, 'stops')} />
                      </label>
                    </div>
                    <button
                      type="button"
                      className="na-icon"
                      aria-label={`Quitar el recorrido ${item.title || i + 1}`}
                      title="Quitar"
                      onClick={() => patch({ itineraries: form.itineraries.filter((other) => other.id !== item.id) })}
                    >
                      <Trash2 size={18} aria-hidden />
                    </button>
                  </>
                )}
              </SortableList>
            ) : null}
            {form.itineraries.length < MAX_ROUTES ? (
              <button type="button" className="na-btn" onClick={addRoute}>
                <Plus size={17} aria-hidden /> Agregar recorrido
              </button>
            ) : (
              <p className="na-hint">Entran hasta {MAX_ROUTES} recorridos.</p>
            )}
          </section>

          <section className="na-card">
            <h2>Antes de venir</h2>
            <label className="na-label">
              Cómo llegar a Trancas
              <textarea
                className="na-input"
                rows={4}
                maxLength={2000}
                value={form.howToArrive}
                placeholder="Desde San Miguel de Tucumán, por la Ruta Nacional 9…"
                onChange={(event) => patch({ howToArrive: event.target.value })}
              />
            </label>
            <label className="na-label">
              Datos útiles, uno por renglón
              <textarea className="na-input" rows={4} value={form.useful} placeholder="Hay cajero automático en el centro" onChange={(event) => patch({ useful: event.target.value })} />
            </label>
            <p className="na-hint">Lo que no cargues no se muestra en el sitio.</p>
          </section>
        </div>

        <aside className="na-aside" aria-label="Portada y contacto">
          <section className="na-card">
            <h2>Foto de portada</h2>
            <FlyerField
              id="tg-hero"
              noun="foto"
              hint="Horizontal y grande. Sin foto se usa la del primer atractivo."
              value={form.heroImageUrl}
              onChange={(heroImageUrl) => patch({ heroImageUrl })}
              disabled={busy}
              onBusy={setUploading}
              notify={notify}
            />
          </section>
          <section className="na-card">
            <h2>Contacto de turismo</h2>
            <label className="na-label">
              Oficina
              <input className="na-input" maxLength={120} value={form.contact.name} placeholder="Oficina de turismo" onChange={onContact('name')} />
            </label>
            <label className="na-label">
              Horario
              <input className="na-input" maxLength={160} value={form.contact.hours} placeholder="Lunes a viernes de 7:00 a 13:00" onChange={onContact('hours')} />
            </label>
            <label className="na-label">
              Teléfono
              <input id="tg-phone" type="tel" className="na-input" maxLength={60} value={form.contact.phone} onChange={onContact('phone')} />
            </label>
            <label className="na-label">
              WhatsApp
              <input id="tg-whatsapp" type="tel" className="na-input" maxLength={60} value={form.contact.whatsapp} onChange={onContact('whatsapp')} />
            </label>
            <label className="na-label">
              Correo
              <input id="tg-email" type="email" className="na-input" maxLength={180} value={form.contact.email} onChange={onContact('email')} />
            </label>
            <p className="na-hint">Aparece en el sitio cuando tiene un teléfono, un WhatsApp o un correo.</p>
          </section>
        </aside>
      </fieldset>
    </TourismAdminPage>
  )
}
