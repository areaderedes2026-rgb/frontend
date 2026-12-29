import { useCallback, useEffect, useState } from 'react'
import { useNeighborhood } from '../context/NeighborhoodContext.jsx'
import { fetchPublicWorks, fetchWorkBySlug } from '../services/worksService.js'

const TTL_MS = 5 * 60 * 1000
const cache = { value: null, at: 0 }

/** Obras publicadas: lo ya visto aparece al instante y se renueva si pasaron cinco minutos. */
export function useWorks() {
  const [state, setState] = useState({ works: cache.value, failed: false })
  const [attempt, setAttempt] = useState(0)

  useEffect(() => {
    if (cache.value && Date.now() - cache.at < TTL_MS) return undefined
    let cancelled = false
    fetchPublicWorks()
      .then((works) => {
        Object.assign(cache, { value: works, at: Date.now() })
        if (!cancelled) setState({ works, failed: false })
      })
      .catch(() => {
        if (!cancelled) setState({ works: cache.value, failed: !cache.value })
      })
    return () => {
      cancelled = true
    }
  }, [attempt])

  const retry = useCallback(() => {
    setState({ works: null, failed: false })
    setAttempt((n) => n + 1)
  }, [])
  return { works: state.works || [], loading: !state.works && !state.failed, failed: state.failed, retry }
}

/** Una obra: si viene de una tarjeta se muestra al instante mientras llega la versión actual. */
export function useWork(slug) {
  const [state, setState] = useState(() => {
    const work = cache.value?.find((item) => item.slug === slug) || null
    return { work, status: work ? 'ready' : 'loading' }
  })
  const [attempt, setAttempt] = useState(0)

  useEffect(() => {
    let cancelled = false
    fetchWorkBySlug(slug)
      .then((work) => {
        if (!cancelled) setState({ work, status: work ? 'ready' : 'missing' })
      })
      .catch(() => {
        if (!cancelled) setState((prev) => (prev.work ? prev : { work: null, status: 'error' }))
      })
    return () => {
      cancelled = true
    }
  }, [slug, attempt])

  const retry = useCallback(() => {
    setState({ work: null, status: 'loading' })
    setAttempt((n) => n + 1)
  }, [])
  return { ...state, retry }
}

/** Nombres de los barrios de una obra; los que ya no existen no aparecen. */
export function useWorkHoods() {
  const { neighborhoods } = useNeighborhood()
  return (work) => neighborhoods.filter((hood) => work?.neighborhoodIds?.includes(hood.id)).map((hood) => hood.name)
}
