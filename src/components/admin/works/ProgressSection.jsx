import { useState } from 'react'
import { Pencil, Plus, Trash2 } from 'lucide-react'
import { workDay } from '../../../data/worksCatalog.js'
import { deleteWorkProgress } from '../../../services/worksService.js'
import { ConfirmDialog } from '../../ui/ConfirmDialog.jsx'
import { ProgressDialog } from './ProgressDialog.jsx'

/** Historial de avances. Se guarda aparte del formulario: `onSaved` recibe la obra actualizada. */
export function ProgressSection({ work, disabled, onSaved, notify }) {
  const [dialog, setDialog] = useState(null)
  const [target, setTarget] = useState(null)
  const [deleting, setDeleting] = useState(false)

  async function remove() {
    setDeleting(true)
    try {
      onSaved(await deleteWorkProgress(work.id, target.id))
      notify('success', 'Avance eliminado.')
      setTarget(null)
    } catch (error) {
      notify('error', error.message)
    }
    setDeleting(false)
  }

  return (
    <section className="na-card">
      {dialog ? (
        <ProgressDialog
          work={work}
          update={dialog.update}
          onClose={() => setDialog(null)}
          onSaved={(next) => {
            onSaved(next)
            setDialog(null)
            notify('success', dialog.update ? 'Avance corregido.' : 'Avance cargado.')
          }}
        />
      ) : null}
      <ConfirmDialog
        open={Boolean(target)}
        onClose={() => setTarget(null)}
        title="¿Eliminar este avance?"
        description={`Se borra el del ${workDay(target?.occurredAt)}, con sus fotos. No se puede deshacer.`}
        confirmLabel="Eliminar"
        loading={deleting}
        onConfirm={remove}
      />
      <div className="na-toolbar">
        <h2>Avances</h2>
        <button type="button" className="na-btn" disabled={disabled} onClick={() => setDialog({})}>
          <Plus size={17} aria-hidden /> Cargar avance
        </button>
      </div>
      {work.updates.length ? (
        <>
          <p className="na-hint">Se guardan en el momento. El porcentaje de la obra es el del avance más nuevo que lo tenga.</p>
          <ul className="na-updates">
            {work.updates.map((update) => (
              <li key={update.id}>
                <div className="na-grow">
                  <p>
                    <b>{workDay(update.occurredAt)}</b>
                    {update.progress != null ? <span className="na-state na-state--scheduled">{update.progress}%</span> : null}
                    {update.photos.length ? <small>{update.photos.length === 1 ? '1 foto' : `${update.photos.length} fotos`}</small> : null}
                  </p>
                  {update.note ? <p>{update.note}</p> : null}
                </div>
                <div className="na-row-actions">
                  <button type="button" className="na-icon" aria-label={`Corregir el avance del ${workDay(update.occurredAt)}`} title="Corregir" onClick={() => setDialog({ update })}>
                    <Pencil size={18} aria-hidden />
                  </button>
                  <button type="button" className="na-icon" aria-label={`Eliminar el avance del ${workDay(update.occurredAt)}`} title="Eliminar" onClick={() => setTarget(update)}>
                    <Trash2 size={18} aria-hidden />
                  </button>
                </div>
              </li>
            ))}
          </ul>
        </>
      ) : (
        <p className="na-hint">Todavía no hay avances. Cada uno lleva fecha, porcentaje, detalle y fotos, y los vecinos los ven en orden.</p>
      )}
    </section>
  )
}
