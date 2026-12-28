import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import {
  nearestNeighborhood,
  readNeighborhoodsContent,
  readStoredNeighborhoodSlug,
  writeStoredNeighborhoodSlug,
} from '../data/neighborhoodsContent.js'
import { fetchNeighborhoodsContent } from '../services/neighborhoodsService.js'
import { readHomeCache, writeHomeCache } from '../utils/homeCache.js'

/** Más lejos que esto no se puede decir que alguien vive en ese barrio. */
const NEAR_KM = 3

const EMPTY = {
  neighborhoods: [],
  selected: null,
  status: 'loading',
  retry: () => {},
  select: () => {},
  locate: async () => ({ status: 'unavailable' }),
}

const NeighborhoodContext = createContext(EMPTY)

const load = () =>
  fetchNeighborhoodsContent().then(({ neighborhoods }) => {
    writeHomeCache('barrios', neighborhoods)
    return neighborhoods
  })

export function NeighborhoodProvider({ children }) {
  // Lo último que se vio en este dispositivo, mientras responde el servidor. Puede haberlo guardado
  // una versión anterior del sitio: se completa igual que lo que llega del servidor.
  const [neighborhoods, setNeighborhoods] = useState(() => {
    const cached = readHomeCache('barrios')
    return Array.isArray(cached) ? readNeighborhoodsContent({ neighborhoods: cached }).neighborhoods : null
  })
  const [failed, setFailed] = useState(false)
  const [choice, setChoice] = useState(readStoredNeighborhoodSlug)

  useEffect(() => {
    let cancelled = false
    load()
      .then((list) => !cancelled && setNeighborhoods(list))
      .catch(() => !cancelled && setFailed(true))
    return () => {
      cancelled = true
    }
  }, [])

  const retry = useCallback(() => {
    setFailed(false)
    load()
      .then(setNeighborhoods)
      .catch(() => setFailed(true))
  }, [])

  const select = useCallback((id) => {
    setChoice(id || '')
    writeStoredNeighborhoodSlug(id || '')
  }, [])

  const locate = useCallback(
    () =>
      new Promise((resolve) => {
        if (!navigator.geolocation) {
          resolve({ status: 'unavailable' })
          return
        }
        navigator.geolocation.getCurrentPosition(
          ({ coords }) => {
            const hit = nearestNeighborhood(neighborhoods, coords.latitude, coords.longitude)
            if (!hit || hit.km > NEAR_KM) {
              resolve({ status: 'far' })
              return
            }
            select(hit.hood.id)
            resolve({ status: 'ok', hood: hit.hood, km: hit.km })
          },
          (error) => resolve({ status: error.code === 1 ? 'denied' : 'unavailable' }),
          { enableHighAccuracy: false, timeout: 10000, maximumAge: 60000 },
        )
      }),
    [neighborhoods, select],
  )

  const value = useMemo(() => {
    const list = neighborhoods || []
    return {
      neighborhoods: list,
      selected: list.find((n) => n.id === choice || n.slug === choice) || null,
      status: neighborhoods ? 'ready' : failed ? 'error' : 'loading',
      retry,
      select,
      locate,
    }
  }, [choice, failed, locate, neighborhoods, retry, select])

  return <NeighborhoodContext.Provider value={value}>{children}</NeighborhoodContext.Provider>
}

export function useNeighborhood() {
  return useContext(NeighborhoodContext)
}
