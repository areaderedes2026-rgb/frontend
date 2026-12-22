import { useId, useRef } from 'react'
import { useModalDialog } from '../../hooks/useModalDialog.js'
import { NewsIcon } from '../news/NewsIcon.jsx'

/** Ventana en escritorio, hoja inferior en celular. */
export function EventDialog({ open, onClose, title, children }) {
  const ref = useRef(null)
  const titleId = useId()
  useModalDialog(ref, open)

  return (
    <dialog
      ref={ref}
      className="nt-dlg ev-dlg"
      aria-labelledby={titleId}
      onCancel={(event) => {
        event.preventDefault()
        onClose()
      }}
      onClick={(event) => {
        if (event.target === ref.current) onClose()
      }}
    >
      {open ? (
        <div className="nt-dlg__in">
          <div className="nt-dlg__head">
            <h2 id={titleId}>{title}</h2>
            <button type="button" className="nt-dlg__close" aria-label="Cerrar" onClick={onClose}>
              <NewsIcon name="close" size={18} />
            </button>
          </div>
          <div className="nt-dlg__body">{children}</div>
        </div>
      ) : null}
    </dialog>
  )
}
