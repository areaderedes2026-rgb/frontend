import { useLayoutEffect, useRef } from 'react'
import { useLocation, useNavigationType } from 'react-router-dom'

const positions = new Map()

/** Recuerda el scroll de cada entrada del historial y lo repone al volver con "atrás". */
export function useScrollMemory(ready) {
  const { key } = useLocation()
  const navigationType = useNavigationType()
  const restoredRef = useRef(false)

  useLayoutEffect(() => {
    if (!ready || restoredRef.current) return
    restoredRef.current = true
    if (navigationType === 'POP' && positions.has(key)) {
      window.scrollTo({ top: positions.get(key), behavior: 'instant' })
    }
  }, [ready, key, navigationType])

  useLayoutEffect(() => {
    if (!ready) return undefined
    const save = () => positions.set(key, window.scrollY)
    window.addEventListener('scroll', save, { passive: true })
    return () => window.removeEventListener('scroll', save)
  }, [ready, key])
}
