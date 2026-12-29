import { useCallback, useEffect, useState } from 'react'
import { WORK_STATUSES, workStatusLabel } from '../../../data/worksCatalog.js'
import { useUnsavedGuard } from '../../../hooks/useUnsavedGuard.js'
import { saveWorkProgress } from '../../../services/worksService.js'
import { dayKeyAr } from '../../../utils/eventTime.js'
import { MAX_UPDATE_PHOTOS, NOTE_MAX, progressProblem, progressToForm } from '../../../utils/workEditorState.js'
import { Modal } from '../../ui/Modal.jsx'
import { PhotoListField } from './PhotoListField.jsx'

/** Cargar un avance nuevo o corregir uno (`update`). Se guarda en el momento. */
export function ProgressDialog({ work, update, onClose, onSaved }) {
  const [base] = useState(() => progressToForm(update))
  const [form, setForm] = useState(base)
  const [saving, setSaving] = useState(false)
  const [uploading, setUploading] = useState(false)
  const [error, setError] = useState('')
  const [asking, setAsking] = useState(false)
  const dirty = JSON.stringify(form) !== JSON.stringify(base)
  const busy = saving || uploading

  const patch = (next) => {
    setForm((prev) => ({ ...prev, ...next }))
    setError('')
    setAsking(false)
  }
  const ask = useCallback(() => setAsking(true), [])
  const close = useCallback(() => (dirty ? setAsking(true) : onClose()), [dirty, onClose])
  useUnsavedGuard(dirty || busy, ask)

  // Al cerrar, el foco vuelve al botón que abrió la ventana.
  useEffect(() => {
    const opener = document.activeElement
    return () => opener?.focus?.()
  }, [])

  async function save(event) {
    event.preventDefault()
    if (busy) return
    const problem = progressProblem(form)
    if (problem) {
      setError(problem)
      return
    }
    setSaving(true)
    setError('')
    try {
      onSaved(await saveWorkProgress(work.id, update?.id, { ...form, progress: form.progress.trim(), note: form.note.trim() }))
    } catch (e) {
      setError(e.message)
      setSaving(false)
    }
  }

  return (
    <Modal
      open
      onClose={close}
      loading={busy}
      title={update ? 'Corregir avance' : 'Cargar avance'}
      description={work.title}
      footer={
        <div className="na">
          {error ? (
            <p className="na-error na-dialog-error" role="alert">
              {error}
            </p>
          ) : null}
          {asking && dirty ? (
            <div className="na-dialog-foot" role="alert">
              <p className="na-grow">Si cerrás, se pierde lo que cargaste.</p>
              <button type="button" className="na-btn na-btn--danger" onClick={onClose}>
                Descartar
              </button>
              <button type="button" className="na-btn na-btn--ink" onClick={() => setAsking(false)}>
                Seguir cargando
              </button>
            </div>
          ) : (
            <div className="na-dialog-foot">
              <button type="button" className="na-btn" disabled={busy} onClick={close}>
                Cancelar
              </button>
              <button type="submit" form="na-progress" className="na-btn na-btn--ink" disabled={busy || (Boolean(update) && !dirty)}>
                {saving ? 'Guardando…' : uploading ? 'Subiendo fotos…' : update ? 'Guardar cambios' : 'Guardar avance'}
              </button>
            </div>
          )}
        </div>
      }
    >
      <form id="na-progress" className="na na-stack" onSubmit={save} noValidate>
        <div className="na-two">
          <label className="na-label">
            Avance total (%)
            <input
              className="na-input"
              inputMode="numeric"
              maxLength={3}
              value={form.progress}
              placeholder={work.progress == null ? 'Opcional' : `Ahora ${work.progress}`}
              onChange={(event) => patch({ progress: event.target.value.replace(/[^\d]/g, '') })}
            />
          </label>
          <label className="na-label">
            Fecha
            <input type="date" className="na-input" max={dayKeyAr()} value={form.occurredAt} onChange={(event) => patch({ occurredAt: event.target.value })} />
          </label>
        </div>
        <label className="na-label">
          Qué se hizo
          <textarea
            className="na-input"
            rows={3}
            maxLength={NOTE_MAX}
            value={form.note}
            placeholder="Se terminó la base y empezó la colocación del piso"
            onChange={(event) => patch({ note: event.target.value })}
          />
          <span className="na-hint">
            {form.note.length} de {NOTE_MAX} caracteres
          </span>
        </label>
        <label className="na-label">
          ¿Cambió el estado?
          <select className="na-input" value={form.status} onChange={(event) => patch({ status: event.target.value })}>
            <option value="">No, sigue {workStatusLabel(work.status).toLowerCase()}</option>
            {WORK_STATUSES.filter((s) => s.id !== work.status).map((s) => (
              <option key={s.id} value={s.id}>
                Pasa a: {s.label}
              </option>
            ))}
          </select>
        </label>
        <div className="na-label">
          Fotos
          <PhotoListField
            photos={form.photos}
            max={MAX_UPDATE_PHOTOS}
            disabled={saving}
            onChange={(apply) => setForm((prev) => ({ ...prev, photos: apply(prev.photos) }))}
            onBusy={setUploading}
            notify={(_, message) => setError(message)}
          />
        </div>
      </form>
    </Modal>
  )
}
