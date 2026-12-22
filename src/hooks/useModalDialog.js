import { useEffect, useLayoutEffect } from 'react'

/** Abre un `<dialog>` modal, traba el scroll de fondo y devuelve el foco al cerrarlo. */
export function useModalDialog(ref, open, onKeyDown) {
  // De layout: hay que cerrarlo antes de que salga de la página para recuperar el foco.
  useLayoutEffect(() => {
    const dialog = ref.current
    if (!open || !dialog) return undefined
    dialog.showModal()
    const root = document.documentElement
    const previous = root.style.overflow
    root.style.overflow = 'hidden'
    return () => {
      root.style.overflow = previous
      dialog.close()
    }
  }, [ref, open])

  useEffect(() => {
    if (!open) return undefined
    function onKey(event) {
      // El menú del sitio también escucha Escape y se llevaría el foco.
      if (event.key === 'Escape') event.stopImmediatePropagation()
      onKeyDown?.(event)
    }
    window.addEventListener('keydown', onKey, true)
    return () => window.removeEventListener('keydown', onKey, true)
  }, [open, onKeyDown])
}
