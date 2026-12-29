import { useCallback, useState } from 'react'
import { useSearchParams } from 'react-router-dom'

/** La ventana para reportar: se abre con un botón o con `?reporte=1&categoria=…`. */
export function useReportDialog() {
  const [params, setParams] = useSearchParams()
  const [state, setState] = useState({ open: false, category: '' })
  const linked = params.get('reporte') === '1'

  const open = useCallback((category = '') => setState({ open: true, category }), [])
  const close = useCallback(() => {
    setState({ open: false, category: '' })
    if (!linked) return
    setParams(
      (current) => {
        const next = new URLSearchParams(current)
        next.delete('reporte')
        next.delete('categoria')
        return next
      },
      { replace: true, preventScrollReset: true },
    )
  }, [linked, setParams])

  return { isOpen: state.open || linked, category: state.category || (linked && params.get('categoria')) || '', open, close }
}
