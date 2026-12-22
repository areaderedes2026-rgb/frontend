import { useEffect } from 'react'

/**
 * Con cambios sin guardar avisa antes de cerrar la pestaña y frena los enlaces internos:
 * `onAttempt` recibe la ruta a la que se quería ir.
 */
export function useUnsavedGuard(active, onAttempt) {
  useEffect(() => {
    if (!active) return undefined
    const onUnload = (event) => event.preventDefault()
    const onClick = (event) => {
      if (event.button !== 0 || event.ctrlKey || event.metaKey || event.shiftKey) return
      const link = event.target.closest?.('a[href]')
      if (!link || link.target === '_blank' || link.origin !== window.location.origin) return
      event.preventDefault()
      event.stopPropagation()
      onAttempt(`${link.pathname}${link.search}`)
    }
    window.addEventListener('beforeunload', onUnload)
    document.addEventListener('click', onClick, true)
    return () => {
      window.removeEventListener('beforeunload', onUnload)
      document.removeEventListener('click', onClick, true)
    }
  }, [active, onAttempt])
}
