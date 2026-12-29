import { useCallback, useMemo, useState } from 'react'
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom'
import { ArrowLeft, ExternalLink, Mail, MessageCircle, Phone } from 'lucide-react'
import { EditorGate } from '../../components/admin/civic/EditorGate.jsx'
import { FlyerField } from '../../components/admin/events/FlyerField.jsx'
import { Notice } from '../../components/admin/news/Notice.jsx'
import { ReportStatus } from '../../components/civic/ReportStatus.jsx'
import { MiniMap } from '../../components/map/MiniMap.jsx'
import { Lightbox } from '../../components/news/Lightbox.jsx'
import { ConfirmDialog } from '../../components/ui/ConfirmDialog.jsx'
import { REPORT_STATUSES, reportStatusLabel } from '../../data/civicCatalog.js'
import { useContentEditorConcurrencyConflict } from '../../hooks/useContentEditorConcurrencyConflict.jsx'
import { useUnsavedGuard } from '../../hooks/useUnsavedGuard.js'
import { categoriesAdmin, reportsAdmin } from '../../services/civicService.js'
import { fetchNeighborhoodsContent } from '../../services/neighborhoodsService.js'
import { shortDay } from '../../utils/civicText.js'
import { ROUTES } from '../../utils/constants.js'
import { formatEventTime } from '../../utils/eventTime.js'
import { getResponsiveMediaImage } from '../../utils/imageUrl.js'
import { focusField } from '../../utils/newsEditorState.js'
import { buildWhatsAppUrl } from '../../utils/whatsapp.js'
import '../../components/admin/news/newsAdmin.css'
import '../../components/admin/map/mapAdmin.css'
import '../../components/admin/civic/civicAdmin.css'
import '../../components/news/noticias.css'
import '../../components/civic/participa.css'

const FIELDS = ['status', 'categorySlug', 'assignedArea', 'publicReply', 'dismissedReason', 'resolutionPhoto', 'internalNotes']
const toForm = (report) => Object.fromEntries(FIELDS.map((key) => [key, report[key]]))
const when = (value) => `${shortDay(value)}, ${formatEventTime(value)}`

const MAIL_NOTES = { sent: ' Le avisamos por correo.', failed: ' El correo de aviso no salió: probá contactarlo por otro medio.' }

export function AdminCivicReport() {
  const { id } = useParams()
  const loader = useCallback(async () => {
    const [report, types, { mailConfigured }, { neighborhoods }] = await Promise.all([
      reportsAdmin.get(id),
      categoriesAdmin.list(),
      reportsAdmin.newCount(),
      fetchNeighborhoodsContent().catch(() => ({ neighborhoods: [] })),
    ])
    return { report, types, mailConfigured, hood: neighborhoods.find((item) => item.id === report.neighborhoodId)?.name || '' }
  }, [id])
  return (
    <EditorGate key={id} loader={loader} back={ROUTES.adminCivic} backLabel="Volver a Reportes">
      {(data) => <ReportEditor {...data} />}
    </EditorGate>
  )
}

function ReportEditor({ report, types, mailConfigured, hood }) {
  const navigate = useNavigate()
  const back = `${ROUTES.adminCivic}${useLocation().state?.search || ''}`
  const [server, setServer] = useState(report)
  const [base, setBase] = useState(() => toForm(report))
  const [form, setForm] = useState(base)
  const [notify, setNotify] = useState(true)
  const [busy, setBusy] = useState('')
  const [uploading, setUploading] = useState(false)
  const [leaving, setLeaving] = useState('')
  const [deleting, setDeleting] = useState(false)
  const [photo, setPhoto] = useState(null)
  const [toast, setToast] = useState(null)

  const dirty = useMemo(() => JSON.stringify(form) !== JSON.stringify(base), [form, base])
  const patch = (next) => setForm((prev) => ({ ...prev, ...next }))
  const say = useCallback((variant, message) => setToast({ variant, message }), [])
  const dismissToast = useCallback(() => setToast(null), [])
  useUnsavedGuard(dirty || uploading, setLeaving)

  const loadServer = useCallback((next) => {
    setServer(next)
    setBase(toForm(next))
    setForm(toForm(next))
  }, [])

  const persist = useCallback(
    async ({ forceOverwrite = false } = {}) => {
      const { report: saved, mail } = await reportsAdmin.update(server.id, { ...form, notify, expectedUpdatedAt: server.updatedAt, forceOverwrite })
      loadServer(saved)
      say(mail === 'failed' ? 'error' : 'success', `Cambios guardados.${MAIL_NOTES[mail] || ''}`)
    },
    [form, loadServer, notify, say, server],
  )

  const { conflictDialog, handleConflict } = useContentEditorConcurrencyConflict({
    reloadFromServer: async () => loadServer(await reportsAdmin.get(server.id)),
    persistContent: persist,
    entityLabel: 'este reporte',
    onReloadSuccess: () => say('success', 'Se cargó la última versión.'),
    onReloadError: (error) => say('error', error.message),
    onForceSaveError: (error) => say('error', error.message),
  })

  async function save() {
    if (form.status === 'dismissed' && !form.dismissedReason.trim()) {
      say('error', 'Contale al vecino por qué no corresponde.')
      focusField('cv-reason')
      return
    }
    setBusy('save')
    try {
      await persist()
    } catch (error) {
      if (!handleConflict(error)) say('error', error.message)
    }
    setBusy('')
  }

  async function remove() {
    setBusy('delete')
    try {
      await reportsAdmin.remove(server.id)
      navigate(back, { replace: true, state: { flash: 'Reporte eliminado.' } })
    } catch (error) {
      setDeleting(false)
      setBusy('')
      say('error', error.message)
    }
  }

  const dismissed = form.status === 'dismissed'
  const photos = server.photos.map((url) => ({ url }))
  const message = dismissed ? form.dismissedReason : form.publicReply
  const greeting = [
    `Hola${server.contactName ? ` ${server.contactName}` : ''}, te escribimos de la Municipalidad de Trancas por tu reporte ${server.code} (${server.categoryName}).`,
    `Estado: ${reportStatusLabel(form.status)}.`,
    message.trim(),
  ]
    .filter(Boolean)
    .join('\n\n')
  const whatsapp = buildWhatsAppUrl(server.contactPhone, greeting)
  const hasContact = server.contactName || server.contactPhone || server.contactEmail
  const canMail = Boolean(server.contactEmail) && mailConfigured
  const isNews = form.status !== base.status || (dismissed ? form.dismissedReason !== base.dismissedReason : form.publicReply !== base.publicReply)

  return (
    <div className="na">
      {toast ? <Notice variant={toast.variant} message={toast.message} onDismiss={dismissToast} /> : null}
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
      <ConfirmDialog
        open={deleting}
        onClose={() => setDeleting(false)}
        title="¿Eliminar este reporte?"
        description="Quien lo envió ya no lo va a poder seguir, y no se puede deshacer. Si no corresponde al municipio, conviene marcarlo como «No corresponde»."
        confirmLabel="Eliminar"
        loading={busy === 'delete'}
        onConfirm={remove}
      />
      {photo == null ? null : <Lightbox items={photos} index={photo} onChange={setPhoto} onClose={() => setPhoto(null)} />}

      <header className="na-bar">
        <Link to={back} className="na-icon" aria-label="Volver a Reportes">
          <ArrowLeft size={20} aria-hidden />
        </Link>
        <div className="na-bar__title">
          <h1>{server.code}</h1>
          <p role="status" data-dirty={dirty || undefined}>
            {busy === 'save' ? 'Guardando…' : uploading ? 'Subiendo foto…' : dirty ? 'Cambios sin guardar' : `Recibido ${when(server.createdAt)}`}
          </p>
        </div>
        <div className="na-bar__actions">
          <a href={`${ROUTES.participa}?code=${server.code}`} target="_blank" rel="noreferrer" className="na-btn">
            <ExternalLink size={17} aria-hidden /> Lo que ve el vecino
          </a>
          <button type="button" className="na-btn na-btn--ink" disabled={Boolean(busy) || uploading || !dirty} onClick={save}>
            Guardar
          </button>
        </div>
      </header>

      <fieldset className="na-editor" disabled={busy === 'save'}>
        <div className="na-main">
          <section className="na-card">
            <h2>Lo que reportó</h2>
            <p className="na-quote">{server.description || 'No escribió una descripción.'}</p>
            {photos.length ? (
              <div className="na-shots">
                {photos.map(({ url }, i) => (
                  <button key={url} type="button" aria-label={`Ampliar foto ${i + 1}`} onClick={() => setPhoto(i)}>
                    <img src={getResponsiveMediaImage(url, { widths: [320], fallbackWidth: 320 }).src} alt="" />
                  </button>
                ))}
              </div>
            ) : null}
            <dl className="na-facts">
              {server.address ? (
                <div>
                  <dt>Dirección o referencia</dt>
                  <dd>{server.address}</dd>
                </div>
              ) : null}
              {hood ? (
                <div>
                  <dt>Barrio</dt>
                  <dd>{hood}</dd>
                </div>
              ) : null}
            </dl>
            <MiniMap lat={server.lat} lng={server.lng} color="#0B1220" icon="cone" zoom={16} className="na-map" />
            <a href={`https://www.google.com/maps/search/?api=1&query=${server.lat},${server.lng}`} target="_blank" rel="noreferrer" className="na-btn">
              <ExternalLink size={17} aria-hidden /> Abrir en Google Maps
            </a>
          </section>

          <section className="na-card">
            <h2>Respuesta para el vecino</h2>
            <p className="na-hint">La ve cuando busca su número de reporte en el sitio.</p>
            {dismissed ? (
              <label className="na-label">
                Por qué no corresponde
                <textarea
                  id="cv-reason"
                  className="na-input"
                  rows={3}
                  maxLength={280}
                  value={form.dismissedReason}
                  placeholder="Es una ruta provincial: ya le pasamos el pedido a Vialidad."
                  onChange={(event) => patch({ dismissedReason: event.target.value })}
                />
              </label>
            ) : (
              <label className="na-label">
                Mensaje
                <textarea
                  className="na-input"
                  rows={3}
                  maxLength={800}
                  value={form.publicReply}
                  placeholder="Pasamos a mirar y lo arreglamos esta semana."
                  onChange={(event) => patch({ publicReply: event.target.value })}
                />
              </label>
            )}
            {form.status === 'resolved' ? (
              <div className="na-label">
                Foto de cómo quedó (opcional)
                <FlyerField
                  id="cv-photo"
                  noun="foto"
                  hint="Arrastrala acá o elegila."
                  value={form.resolutionPhoto}
                  onChange={(resolutionPhoto) => patch({ resolutionPhoto })}
                  disabled={busy === 'save'}
                  onBusy={setUploading}
                  notify={say}
                />
              </div>
            ) : null}
            {canMail ? (
              <label className="na-check">
                <input type="checkbox" checked={notify} onChange={(event) => setNotify(event.target.checked)} />
                <span>
                  <b>Avisarle por correo al guardar</b>
                  <small>{isNews ? `Sale a ${server.contactEmail}.` : 'Solo se envía si cambia el estado o la respuesta.'}</small>
                </span>
              </label>
            ) : null}
          </section>
        </div>

        <aside className="na-aside" aria-label="Gestión">
          <section className="na-card">
            <h2>Gestión</h2>
            <label className="na-label">
              Estado
              <select className="na-input" value={form.status} onChange={(event) => patch({ status: event.target.value })}>
                {REPORT_STATUSES.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.label}
                  </option>
                ))}
              </select>
            </label>
            <label className="na-label">
              Tipo
              <select className="na-input" value={form.categorySlug} onChange={(event) => patch({ categorySlug: event.target.value })}>
                {types.some((type) => type.slug === form.categorySlug) ? null : <option value={form.categorySlug}>{form.categorySlug}</option>}
                {types.map((type) => (
                  <option key={type.slug} value={type.slug}>
                    {type.name}
                  </option>
                ))}
              </select>
            </label>
            <label className="na-label">
              Área a cargo
              <input className="na-input" list="cv-areas" maxLength={160} value={form.assignedArea} onChange={(event) => patch({ assignedArea: event.target.value })} />
              <datalist id="cv-areas">
                {[...new Set(types.map((type) => type.areaName).filter(Boolean))].map((area) => (
                  <option key={area} value={area} />
                ))}
              </datalist>
            </label>
            <label className="na-label">
              Notas internas
              <textarea
                className="na-input"
                rows={3}
                maxLength={5000}
                value={form.internalNotes}
                placeholder="Solo se ven en este panel"
                onChange={(event) => patch({ internalNotes: event.target.value })}
              />
            </label>
          </section>

          <section className="na-card">
            <h2>Contacto</h2>
            {hasContact ? (
              <>
                {server.contactName ? <p>{server.contactName}</p> : null}
                {whatsapp ? (
                  <a href={whatsapp} target="_blank" rel="noreferrer" className="na-btn">
                    <MessageCircle size={17} aria-hidden /> Escribirle por WhatsApp
                  </a>
                ) : null}
                {server.contactPhone ? (
                  <a href={`tel:${server.contactPhone.replace(/[^\d+]/g, '')}`} className="na-btn">
                    <Phone size={17} aria-hidden /> {server.contactPhone}
                  </a>
                ) : null}
                {server.contactEmail ? (
                  <a href={`mailto:${server.contactEmail}?subject=${encodeURIComponent(`Tu reporte ${server.code}`)}`} className="na-btn na-btn--mail">
                    <Mail size={17} aria-hidden /> <span>{server.contactEmail}</span>
                  </a>
                ) : null}
              </>
            ) : (
              <p className="na-hint">No dejó datos de contacto. Puede ver la respuesta con su número de reporte.</p>
            )}
          </section>

          <section className="na-card">
            <h2>Movimientos</h2>
            <ul className="na-log">
              {[...server.history].reverse().map((step, i) => (
                <li key={i}>
                  <ReportStatus status={step.status} />
                  <small>{when(step.at)}</small>
                  {step.message}
                </li>
              ))}
            </ul>
          </section>

          <button type="button" className="na-btn na-btn--danger" disabled={Boolean(busy) || uploading} onClick={() => setDeleting(true)}>
            Eliminar
          </button>
        </aside>
      </fieldset>
    </div>
  )
}
