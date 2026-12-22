import { useEffect } from 'react'
import { X } from 'lucide-react'

/** Aviso al pie: el común del panel taparía los botones de guardar. */
export function Notice({ variant, message, onDismiss }) {
  useEffect(() => {
    const timer = setTimeout(onDismiss, 6000)
    return () => clearTimeout(timer)
  }, [message, onDismiss])

  return (
    <div className="na-notice" data-variant={variant} role={variant === 'error' ? 'alert' : 'status'}>
      <p>{message}</p>
      <button type="button" className="na-icon" aria-label="Cerrar aviso" onClick={onDismiss}>
        <X size={18} aria-hidden />
      </button>
    </div>
  )
}
