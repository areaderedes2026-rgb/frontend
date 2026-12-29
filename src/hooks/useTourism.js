import { useCallback, useEffect, useState } from 'react'
import { fetchGuide, fetchPlace, fetchPlaces, fetchVenues } from '../services/tourismService.js'

const TTL_MS = 5 * 60 * 1000
const cache = new Map()
const LOADERS = {
  atractivos: fetchPlaces,
  gastronomia: () => fetchVenues('gastronomia'),
  hospedajes: () => fetchVenues('hospedajes'),
  guia: fetchGuide,
}

/** Un solo pedido aunque lo necesiten a la vez las tarjetas y el mapa. */
export function loadTourism(source) {
  const hit = cache.get(source) || {}
  if (hit.data && Date.now() - hit.at < TTL_MS) return Promise.resolve(hit.data)
  if (hit.pending) return hit.pending
  const pending = LOADERS[source]().then(
    (data) => {
      cache.set(source, { data, at: Date.now() })
      return data
    },
    (error) => {
      cache.set(source, { ...hit, pending: undefined })
      throw error
    },
  )
  cache.set(source, { ...hit, pending })
  return pending
}

/** Lo ya visto aparece al instante y se renueva si pasaron cinco minutos. */
export function useTourism(source) {
  const [state, setState] = useState(() => ({ data: cache.get(source)?.data, failed: false }))
  const [attempt, setAttempt] = useState(0)

  useEffect(() => {
    let cancelled = false
    loadTourism(source)
      .then((data) => {
        if (!cancelled) setState((prev) => (prev.data === data ? prev : { data, failed: false }))
      })
      .catch(() => {
        if (!cancelled) setState((prev) => ({ ...prev, failed: !prev.data }))
      })
    return () => {
      cancelled = true
    }
  }, [source, attempt])

  const retry = useCallback(() => {
    setState({ data: undefined, failed: false })
    setAttempt((n) => n + 1)
  }, [])
  return { data: state.data, loading: !state.data && !state.failed, failed: state.failed, retry }
}

/** Un atractivo: si viene de una tarjeta se muestra al instante mientras llega la versión actual. */
export function usePlace(slug) {
  const [state, setState] = useState(() => {
    const place = cache.get('atractivos')?.data?.find((item) => item.slug === slug) || null
    return { place, status: place ? 'ready' : 'loading' }
  })
  const [attempt, setAttempt] = useState(0)

  useEffect(() => {
    let cancelled = false
    fetchPlace(slug)
      .then((place) => {
        if (!cancelled) setState({ place, status: place ? 'ready' : 'missing' })
      })
      .catch(() => {
        if (!cancelled) setState((prev) => (prev.place ? prev : { place: null, status: 'error' }))
      })
    return () => {
      cancelled = true
    }
  }, [slug, attempt])

  const retry = useCallback(() => {
    setState({ place: null, status: 'loading' })
    setAttempt((n) => n + 1)
  }, [])
  return { ...state, retry }
}
