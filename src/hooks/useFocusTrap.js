import { useEffect } from 'react'

const FOCUSABLE =
  'a[href], button:not([disabled]), textarea:not([disabled]), input:not([disabled]), select:not([disabled]), [tabindex]:not([tabindex="-1"])'

export function useFocusTrap(active, ref) {
  useEffect(() => {
    if (!active) return
    const root = ref.current
    if (!root) return

    const list = () =>
      [...root.querySelectorAll(FOCUSABLE)].filter(
        (el) => el.getAttribute('aria-hidden') !== 'true' && !el.hasAttribute('inert'),
      )

    const previous = document.activeElement
    const first = list()[0]
    first?.focus()

    function onKey(e) {
      if (e.key !== 'Tab') return
      const items = list()
      if (!items.length) return
      const firstEl = items[0]
      const lastEl = items[items.length - 1]
      if (e.shiftKey && document.activeElement === firstEl) {
        e.preventDefault()
        lastEl.focus()
      } else if (!e.shiftKey && document.activeElement === lastEl) {
        e.preventDefault()
        firstEl.focus()
      }
    }

    document.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('keydown', onKey)
      if (previous && typeof previous.focus === 'function') previous.focus()
    }
  }, [active, ref])
}
