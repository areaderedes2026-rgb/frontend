import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import {
  DEFAULT_NEIGHBORHOODS_CONTENT,
  mergeNeighborhoodsContent,
  nearestNeighborhood,
  readStoredNeighborhoodSlug,
  writeStoredNeighborhoodSlug,
} from '../data/neighborhoodsContent.js'
import { fetchNeighborhoodsContent } from '../services/neighborhoodsService.js'

const NeighborhoodContext = createContext(null)

export function NeighborhoodProvider({ children }) {
  const [content, setContent] = useState(() =>
    mergeNeighborhoodsContent(DEFAULT_NEIGHBORHOODS_CONTENT, {}),
  )
  const [slug, setSlugState] = useState('')
  const [ready, setReady] = useState(false)

  useEffect(() => {
    setSlugState(readStoredNeighborhoodSlug())
    let cancelled = false
    fetchNeighborhoodsContent()
      .then((remote) => {
        if (!cancelled) setContent(mergeNeighborhoodsContent(DEFAULT_NEIGHBORHOODS_CONTENT, remote || {}))
      })
      .catch(() => {
        if (!cancelled) setContent(mergeNeighborhoodsContent(DEFAULT_NEIGHBORHOODS_CONTENT, {}))
      })
      .finally(() => {
        if (!cancelled) setReady(true)
      })
    return () => {
      cancelled = true
    }
  }, [])

  const neighborhoods = content.neighborhoods || []
  const selected = useMemo(
    () => neighborhoods.find((n) => n.slug === slug || n.id === slug) || null,
    [neighborhoods, slug],
  )

  const setSlug = useCallback((next) => {
    const value = String(next || '').trim()
    setSlugState(value)
    writeStoredNeighborhoodSlug(value)
  }, [])

  const selectByLocation = useCallback(() => {
    if (!navigator?.geolocation) return Promise.resolve(null)
    return new Promise((resolve) => {
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          const found = nearestNeighborhood(
            neighborhoods,
            pos.coords.latitude,
            pos.coords.longitude,
          )
          if (found) setSlug(found.slug)
          resolve(found)
        },
        () => resolve(null),
        { enableHighAccuracy: false, timeout: 8000, maximumAge: 60000 },
      )
    })
  }, [neighborhoods, setSlug])

  const value = useMemo(
    () => ({
      content,
      neighborhoods,
      selected,
      slug,
      setSlug,
      ready,
      selectByLocation,
    }),
    [content, neighborhoods, ready, selectByLocation, selected, setSlug, slug],
  )

  return <NeighborhoodContext.Provider value={value}>{children}</NeighborhoodContext.Provider>
}

export function useNeighborhood() {
  const ctx = useContext(NeighborhoodContext)
  if (!ctx) {
    return {
      content: mergeNeighborhoodsContent(DEFAULT_NEIGHBORHOODS_CONTENT, {}),
      neighborhoods: DEFAULT_NEIGHBORHOODS_CONTENT.neighborhoods,
      selected: null,
      slug: '',
      setSlug: () => {},
      ready: true,
      selectByLocation: async () => null,
    }
  }
  return ctx
}
