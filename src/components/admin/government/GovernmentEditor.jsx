import { useCallback, useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { GOVERNMENT_PAGES } from '../../../data/government.js'
import { useContentEditorConcurrencyConflict } from '../../../hooks/useContentEditorConcurrencyConflict.jsx'
import { useLoaded } from '../../../hooks/useLoaded.js'
import { useUnsavedGuard } from '../../../hooks/useUnsavedGuard.js'
import { fetchGovernment, saveGovernment } from '../../../services/governmentService.js'
import { ROUTES } from '../../../utils/constants.js'
import { focusField } from '../../../utils/newsEditorState.js'
import { ConfirmDialog } from '../../ui/ConfirmDialog.jsx'
import { SectionAdminPage } from '../SectionAdminPage.jsx'
import '../areas/areaAdmin.css'
import './governmentAdmin.css'

const TABS = GOVERNMENT_PAGES.map((item) => [ROUTES.adminGovernment(item.key), item.label])

/**
 * Pantalla de una página de Gobierno. `state`: { toForm, toPayload, problemOf }.
 * `partsOf(form)`: [clave, nombre, cantidad]. `children` recibe { form, patch, part, ... }.
 */
export function GovernmentEditor({ page, state, partsOf, children }) {
  const loader = useCallback(() => fetchGovernment(page).then((content) => ({ content })), [page])
  const { data, loading, error, reload } = useLoaded(loader)
  const { to } = GOVERNMENT_PAGES.find((item) => item.key === page)
  const frame = { title: 'Gobierno', tabs: TABS, siteHref: to }
  if (!data) return <SectionAdminPage {...frame} loading={loading} error={error} onRetry={reload} toast={null} onToastEnd={() => {}} />
  return (
    <Editor page={page} frame={frame} saved={data.content} state={state} partsOf={partsOf}>
      {children}
    </Editor>
  )
}

function Editor({ page, frame, saved, state, partsOf, children }) {
  const navigate = useNavigate()
  const [stamp, setStamp] = useState(saved?.updatedAt || null)
  const [base, setBase] = useState(() => state.toForm(saved))
  const [form, setForm] = useState(base)
  const [part, setPart] = useState('datos')
  const [openId, setOpenId] = useState('')
  const [busy, setBusy] = useState(false)
  const [uploads, setUploads] = useState({})
  const [leaving, setLeaving] = useState('')
  const [toast, setToast] = useState(null)

  const uploading = Object.values(uploads).some(Boolean)
  const dirty = useMemo(() => JSON.stringify(form) !== JSON.stringify(base), [form, base])
  const notify = useCallback((variant, message) => setToast({ variant, message }), [])
  const patch = (next) => setForm((prev) => ({ ...prev, ...(typeof next === 'function' ? next(prev) : next) }))
  useUnsavedGuard(dirty || uploading, setLeaving)

  function load(content) {
    const next = state.toForm(content)
    setStamp(content?.updatedAt || null)
    setBase(next)
    setForm(next)
  }

  async function persist({ forceOverwrite = false } = {}) {
    load(await saveGovernment(page, { ...state.toPayload(form), expectedUpdatedAt: stamp, forceOverwrite }))
    notify('success', 'Cambios guardados. Ya se ven en el sitio.')
  }

  const { conflictDialog, handleConflict } = useContentEditorConcurrencyConflict({
    reloadFromServer: async () => load(await fetchGovernment(page)),
    persistContent: persist,
    entityLabel: 'esta página',
    onReloadSuccess: () => notify('success', 'Se cargó la última versión.'),
    onReloadError: (error) => notify('error', error.message),
    onForceSaveError: (error) => notify('error', error.message),
  })

  function goTo(nextPart, item = '') {
    setPart(nextPart)
    setOpenId(item)
  }

  async function save() {
    const problem = state.problemOf(form)
    if (problem) {
      notify('error', problem.message)
      goTo(problem.part || 'datos', problem.item)
      window.setTimeout(() => focusField(problem.id))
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

  const parts = partsOf?.(form)
  const saveState = busy ? 'Guardando…' : uploading ? 'Subiendo…' : dirty ? 'Cambios sin guardar' : 'Todo guardado'

  return (
    <SectionAdminPage
      {...frame}
      toast={toast}
      onToastEnd={setToast}
      action={
        <>
          <p role="status" className="na-hint go-state" data-dirty={dirty || undefined}>
            {saveState}
          </p>
          <button type="button" className="na-btn na-btn--ink" disabled={busy || uploading || !dirty} onClick={save}>
            Guardar cambios
          </button>
        </>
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
      {parts ? (
        <div className="na-chips go-parts" role="group" aria-label="Partes de la página">
          {parts.map(([key, label, count]) => (
            <button key={key} type="button" aria-pressed={part === key} onClick={() => goTo(key)}>
              {label} {count ? <small>{count}</small> : null}
            </button>
          ))}
        </div>
      ) : null}
      <fieldset disabled={busy} style={{ minWidth: 0 }}>
        {children({
          form,
          patch,
          part,
          list: { openId, onOpen: setOpenId },
          on: (key) => (event) => patch({ [key]: event.target.value }),
          /** Cambia los elementos de una parte con lista: { title, enabled, items }. */
          changeItems: (key) => (apply) => patch((prev) => ({ [key]: { ...prev[key], items: apply(prev[key].items) } })),
          patchPart: (key) => (next) => patch((prev) => ({ [key]: { ...prev[key], ...next } })),
          upload: { disabled: busy, notify, onBusy: (key) => (value) => setUploads((prev) => ({ ...prev, [key]: value })) },
        })}
      </fieldset>
    </SectionAdminPage>
  )
}
