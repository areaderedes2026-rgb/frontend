import { useCallback, useMemo, useState } from 'react'
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom'
import { ArrowLeft, Plus, Trash2 } from 'lucide-react'
import { EditorGate } from '../../components/admin/civic/EditorGate.jsx'
import { Notice } from '../../components/admin/news/Notice.jsx'
import { SortableList } from '../../components/admin/news/SortableList.jsx'
import { ConfirmDialog } from '../../components/ui/ConfirmDialog.jsx'
import { useContentEditorConcurrencyConflict } from '../../hooks/useContentEditorConcurrencyConflict.jsx'
import { useUnsavedGuard } from '../../hooks/useUnsavedGuard.js'
import { pollsAdmin } from '../../services/civicService.js'
import { ROUTES } from '../../utils/constants.js'
import { focusField } from '../../utils/newsEditorState.js'
import { MAX_OPTIONS, RESULTS_MODES, emptyPoll, newOption, pollProblem, pollState, pollToForm, pollToPayload, totalVotes, votesLabel } from '../../utils/pollEditorState.js'
import '../../components/admin/news/newsAdmin.css'
import '../../components/admin/civic/civicAdmin.css'

async function findPoll(id) {
  const poll = (await pollsAdmin.list()).find((item) => item.id === id)
  if (!poll) throw new Error('Puede que la hayan eliminado.')
  return poll
}

export function AdminCivicPollEditor() {
  const { id } = useParams()
  const loader = useCallback(async () => ({ saved: id ? await findPoll(id) : null }), [id])
  return (
    <EditorGate key={id || 'nueva'} loader={loader} back={ROUTES.adminCivicPolls} backLabel="Volver a Encuestas">
      {({ saved }) => <PollForm saved={saved} />}
    </EditorGate>
  )
}

function PollForm({ saved }) {
  const navigate = useNavigate()
  const { state } = useLocation()
  const [server, setServer] = useState(saved)
  const [base, setBase] = useState(() => (saved ? pollToForm(saved) : emptyPoll()))
  const [form, setForm] = useState(base)
  const [busy, setBusy] = useState('')
  const [leaving, setLeaving] = useState('')
  const [deleting, setDeleting] = useState(false)
  const [toast, setToast] = useState(() => (state?.flash ? { variant: 'success', message: state.flash } : null))

  const dirty = useMemo(() => JSON.stringify(form) !== JSON.stringify(base), [form, base])
  const patch = (next) => setForm((prev) => ({ ...prev, ...next }))
  const setOptions = (change) => setForm((prev) => ({ ...prev, options: change(prev.options) }))
  const say = useCallback((variant, message) => setToast({ variant, message }), [])
  const dismissToast = useCallback(() => setToast(null), [])
  useUnsavedGuard(dirty, setLeaving)

  const loadServer = useCallback((next) => {
    setServer(next)
    setBase(pollToForm(next))
    setForm(pollToForm(next))
  }, [])

  const persist = useCallback(
    async ({ forceOverwrite = false } = {}) => {
      const payload = pollToPayload(form)
      if (server) {
        loadServer(await pollsAdmin.update(server.id, { ...payload, expectedUpdatedAt: server.updatedAt, forceOverwrite }))
        say('success', 'Cambios guardados.')
        return
      }
      const created = await pollsAdmin.create(payload)
      const flash = !created.isActive ? 'Guardada, sin mostrarse en el sitio.' : pollState(created)[0] === 'Abierta' ? 'Publicada. Ya se puede votar.' : 'Guardada. Se abre sola en la fecha que pusiste.'
      navigate(ROUTES.adminCivicPollEdit(created.id), { replace: true, state: { flash } })
    },
    [form, loadServer, navigate, say, server],
  )

  const { conflictDialog, handleConflict } = useContentEditorConcurrencyConflict({
    reloadFromServer: async () => loadServer(await findPoll(server.id)),
    persistContent: persist,
    entityLabel: 'esta encuesta',
    onReloadSuccess: () => say('success', 'Se cargó la última versión.'),
    onReloadError: (error) => say('error', error.message),
    onForceSaveError: (error) => say('error', error.message),
  })

  async function save() {
    const problem = pollProblem(form)
    if (problem) {
      say('error', problem.message)
      focusField(problem.id)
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
      await pollsAdmin.remove(server.id)
      navigate(ROUTES.adminCivicPolls, { replace: true, state: { flash: 'Encuesta eliminada.' } })
    } catch (error) {
      setDeleting(false)
      setBusy('')
      say('error', error.message)
    }
  }

  const votes = server ? totalVotes(server) : 0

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
        title="¿Eliminar esta encuesta?"
        description={`Se borra con ${votesLabel(votes)} y no se puede deshacer. Si solo querés que no se vea, podés ocultarla.`}
        confirmLabel="Eliminar"
        loading={busy === 'delete'}
        onConfirm={remove}
      />

      <header className="na-bar">
        <Link to={ROUTES.adminCivicPolls} className="na-icon" aria-label="Volver a Encuestas">
          <ArrowLeft size={20} aria-hidden />
        </Link>
        <div className="na-bar__title">
          <h1>{server ? 'Editar encuesta' : 'Nueva encuesta'}</h1>
          <p role="status" data-dirty={dirty || undefined}>
            {busy === 'save' ? 'Guardando…' : dirty ? 'Cambios sin guardar' : server ? 'Todo guardado' : ''}
          </p>
        </div>
        <div className="na-bar__actions">
          <button type="button" className="na-btn na-btn--ink" disabled={Boolean(busy) || (Boolean(server) && !dirty)} onClick={save}>
            {!form.isActive ? 'Guardar oculta' : server && base.isActive ? 'Guardar cambios' : 'Publicar'}
          </button>
        </div>
      </header>

      <fieldset className="na-editor" disabled={busy === 'save'}>
        <div className="na-main">
          <section className="na-card">
            <label className="na-label">
              Pregunta
              <textarea
                id="po-question"
                className="na-input na-title"
                rows={1}
                maxLength={280}
                value={form.question}
                placeholder="¿Qué te gustaría para la plaza?"
                onChange={(event) => patch({ question: event.target.value.replace(/\n/g, ' ') })}
              />
            </label>
            {votes ? <p className="na-warn">Ya hay {votesLabel(votes)}. Corregí errores de escritura, pero no cambies el sentido de lo que se votó.</p> : null}
          </section>

          <section className="na-card">
            <h2 id="po-options" tabIndex={-1}>
              Opciones
            </h2>
            <SortableList items={form.options} getKey={(option) => option.key} getName={(option) => option.label || 'opción vacía'} onChange={(options) => patch({ options })}>
              {(option, i) => (
                <>
                  <input
                    id={`po-${option.key}`}
                    className="na-input"
                    maxLength={180}
                    aria-label={`Opción ${i + 1}`}
                    placeholder={`Opción ${i + 1}`}
                    value={option.label}
                    onChange={(event) => setOptions((list) => list.map((other) => (other.key === option.key ? { ...other, label: event.target.value } : other)))}
                  />
                  {option.votes ? (
                    <small className="na-votes">{votesLabel(option.votes)}</small>
                  ) : (
                    <button
                      type="button"
                      className="na-icon"
                      aria-label={`Quitar opción ${i + 1}`}
                      title="Quitar"
                      disabled={form.options.length <= 2}
                      onClick={() => setOptions((list) => list.filter((other) => other.key !== option.key))}
                    >
                      <Trash2 size={18} aria-hidden />
                    </button>
                  )}
                </>
              )}
            </SortableList>
            {form.options.length < MAX_OPTIONS ? (
              <button type="button" className="na-btn" onClick={() => setOptions((list) => [...list, newOption()])}>
                <Plus size={17} aria-hidden /> Agregar opción
              </button>
            ) : (
              <p className="na-hint">Hasta {MAX_OPTIONS} opciones.</p>
            )}
          </section>

          <section className="na-card">
            <h2>Cuándo se vota</h2>
            <div className="na-two na-two--dates">
              <label className="na-label">
                Abre
                <input id="po-opens" type="datetime-local" className="na-input" value={form.opensAt} onChange={(event) => patch({ opensAt: event.target.value })} />
              </label>
              <label className="na-label">
                Cierra
                <input id="po-closes" type="datetime-local" className="na-input" min={form.opensAt} value={form.closesAt} onChange={(event) => patch({ closesAt: event.target.value })} />
              </label>
            </div>
            <p className="na-hint">Abre y cierra sola, en hora de Trancas. Al cerrar, pasa a «Encuestas anteriores» con el resultado.</p>
          </section>
        </div>

        <aside className="na-aside" aria-label="Publicación">
          <section className="na-card">
            <h2>Publicación</h2>
            <div className="na-seg na-seg--full" role="group" aria-label="Quién la ve">
              {[
                [false, 'Oculta'],
                [true, 'Publicada'],
              ].map(([value, label]) => (
                <button key={label} type="button" aria-pressed={form.isActive === value} onClick={() => patch({ isActive: value })}>
                  {label}
                </button>
              ))}
            </div>
            <label className="na-check">
              <input type="checkbox" checked={form.isFeatured} onChange={(event) => patch({ isFeatured: event.target.checked })} />
              <span>
                <b>Mostrar primero</b>
                <small>Es la que sale en el inicio si hay varias abiertas.</small>
              </span>
            </label>
            <label className="na-label">
              Los resultados se ven
              <select className="na-input" value={form.resultsMode} onChange={(event) => patch({ resultsMode: event.target.value })}>
                {RESULTS_MODES.map((mode) => (
                  <option key={mode.id} value={mode.id}>
                    {mode.label}
                  </option>
                ))}
              </select>
            </label>
          </section>

          {server ? (
            <section className="na-card">
              <h2>Resultado {pollState(server)[0] === 'Cerrada' ? 'final' : 'hasta ahora'}</h2>
              {votes ? (
                <ul className="na-bars">
                  {server.options.map((option) => (
                    <li key={option.id}>
                      <p>
                        {option.label} <b>{Math.round((option.votes / votes) * 100)}%</b>
                      </p>
                      <span style={{ width: `${(option.votes / votes) * 100}%` }} />
                      <small>{votesLabel(option.votes)}</small>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="na-hint">Todavía no votó nadie.</p>
              )}
            </section>
          ) : null}

          {server ? (
            <button type="button" className="na-btn na-btn--danger" disabled={Boolean(busy)} onClick={() => setDeleting(true)}>
              Eliminar
            </button>
          ) : null}
        </aside>
      </fieldset>
    </div>
  )
}
