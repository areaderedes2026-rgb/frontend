import { useCallback, useMemo, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { ArrowLeft, ExternalLink } from 'lucide-react'
import { ServiceFields } from '../../components/admin/areas/ServiceFields.jsx'
import { EditorGate } from '../../components/admin/civic/EditorGate.jsx'
import { Notice } from '../../components/admin/news/Notice.jsx'
import { ConfirmDialog } from '../../components/ui/ConfirmDialog.jsx'
import { useContentEditorConcurrencyConflict } from '../../hooks/useContentEditorConcurrencyConflict.jsx'
import { useUnsavedGuard } from '../../hooks/useUnsavedGuard.js'
import { fetchAreaProfileService, updateAreaProfileService } from '../../services/areaProfilesService.js'
import { serviceProblem, serviceToForm } from '../../utils/areaEditorState.js'
import { ROUTES } from '../../utils/constants.js'
import { focusField } from '../../utils/newsEditorState.js'
import '../../components/admin/tourism/tourismAdmin.css'
import '../../components/admin/areas/areaAdmin.css'

/** Un solo servicio, para quien tiene permiso nada más que sobre ese. */
export function AdminAreaServiceEditor() {
  const { areaSlug, serviceId } = useParams()
  const loader = useCallback(() => fetchAreaProfileService(areaSlug, serviceId), [areaSlug, serviceId])
  return (
    <EditorGate key={`${areaSlug}/${serviceId}`} loader={loader} back={ROUTES.adminMyAreaServices} backLabel="Volver a Mis servicios">
      {(data) => <ServiceForm saved={data} />}
    </EditorGate>
  )
}

function ServiceForm({ saved }) {
  const navigate = useNavigate()
  const { areaSlug, serviceId } = useParams()
  const [stamp, setStamp] = useState(saved.updatedAt)
  const [base, setBase] = useState(() => serviceToForm(saved.service))
  const [form, setForm] = useState(base)
  const [saving, setSaving] = useState(false)
  const [uploads, setUploads] = useState({})
  const [leaving, setLeaving] = useState('')
  const [toast, setToast] = useState(null)

  const uploading = Object.values(uploads).some(Boolean)
  const dirty = useMemo(() => JSON.stringify(form) !== JSON.stringify(base), [form, base])
  const patch = (next) => setForm((prev) => ({ ...prev, ...(typeof next === 'function' ? next(prev) : next) }))
  const notify = useCallback((variant, message) => setToast({ variant, message }), [])
  const dismissToast = useCallback(() => setToast(null), [])
  useUnsavedGuard(dirty || uploading, setLeaving)

  function load(data) {
    setStamp(data.updatedAt)
    setBase(serviceToForm(data.service))
    setForm(serviceToForm(data.service))
  }

  async function persist({ forceOverwrite = false } = {}) {
    load(await updateAreaProfileService(areaSlug, serviceId, { service: form, expectedUpdatedAt: stamp, forceOverwrite }))
    notify('success', 'Cambios guardados. Ya se ven en el sitio.')
  }

  const { conflictDialog, handleConflict } = useContentEditorConcurrencyConflict({
    reloadFromServer: async () => load(await fetchAreaProfileService(areaSlug, serviceId)),
    persistContent: persist,
    entityLabel: 'este servicio',
    onReloadSuccess: () => notify('success', 'Se cargó la última versión.'),
    onReloadError: (error) => notify('error', error.message),
    onForceSaveError: (error) => notify('error', error.message),
  })

  async function save() {
    const problem = serviceProblem(form)
    if (problem) {
      notify('error', problem.message)
      focusField(problem.id)
      return
    }
    setSaving(true)
    try {
      await persist()
    } catch (error) {
      if (!handleConflict(error)) notify('error', error.message)
    }
    setSaving(false)
  }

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
      <header className="na-bar">
        <Link to={ROUTES.adminMyAreaServices} className="na-icon" aria-label="Volver a Mis servicios">
          <ArrowLeft size={20} aria-hidden />
        </Link>
        <div className="na-bar__title">
          <h1>{saved.area.title}</h1>
          <p role="status" data-dirty={dirty || undefined}>
            {saving ? 'Guardando…' : uploading ? 'Subiendo fotos…' : dirty ? 'Cambios sin guardar' : 'Todo guardado'}
          </p>
        </div>
        <div className="na-bar__actions">
          <a href={ROUTES.areaServiceDetail(areaSlug, encodeURIComponent(serviceId))} target="_blank" rel="noreferrer" className="na-btn">
            <ExternalLink size={17} aria-hidden /> Ver en el sitio
          </a>
          <button type="button" className="na-btn na-btn--ink" disabled={saving || uploading || !dirty} onClick={save}>
            Guardar cambios
          </button>
        </div>
      </header>
      <fieldset className="na-one na-stack" disabled={saving}>
        <ServiceFields service={form} patch={patch} disabled={saving} onBusy={(key, value) => setUploads((prev) => ({ ...prev, [key]: value }))} notify={notify} />
      </fieldset>
    </div>
  )
}
