import { useCallback, useEffect, useState } from 'react'
import { fetchEventDays, fetchPastEvents, fetchPublicEventBySlug, fetchPublicEvents } from '../services/eventsService.js'

const TTL_MS = 5 * 60 * 1000
export const PAST_PAGE_SIZE = 10

const upcomingCache = { value: null, at: 0 }
const daysCache = { value: null, at: 0 }
const pastCache = new Map()

const isFresh = (entry) => Boolean(entry?.value) && Date.now() - entry.at < TTL_MS

/** Muestra lo guardado al instante y lo renueva si pasaron cinco minutos. */
function useCached(cache, request) {
  const [state, setState] = useState({ value: cache.value, failed: false })
  const [attempt, setAttempt] = useState(0)

  useEffect(() => {
    if (isFresh(cache)) return undefined
    let cancelled = false
    request()
      .then((value) => {
        Object.assign(cache, { value, at: Date.now() })
        if (!cancelled) setState({ value, failed: false })
      })
      .catch(() => {
        if (!cancelled) setState({ value: cache.value, failed: !cache.value })
      })
    return () => {
      cancelled = true
    }
  }, [cache, request, attempt])

  const retry = useCallback(() => {
    setState({ value: null, failed: false })
    setAttempt((n) => n + 1)
  }, [])
  const value = state.value || cache.value
  return { value, loading: !value && !state.failed, failed: state.failed, retry }
}

export function useUpcomingEvents() {
  const { value, ...rest } = useCached(upcomingCache, fetchPublicEvents)
  return { events: value || [], ...rest }
}

export function useEventDays() {
  return useCached(daysCache, fetchEventDays).value || []
}

/** Eventos pasados, de a diez, según los filtros. */
export function usePastEvents({ q, cat, dia, enabled = true }) {
  const key = JSON.stringify([q, cat, dia])
  const [wanted, setWanted] = useState({ key, count: PAST_PAGE_SIZE })
  const [, refresh] = useState(0)
  const [failedKey, setFailedKey] = useState('')
  const count = wanted.key === key ? wanted.count : Math.max(PAST_PAGE_SIZE, pastCache.get(key)?.value.items.length || 0)

  useEffect(() => {
    if (!enabled) return undefined
    const saved = pastCache.get(key)
    const items = isFresh(saved) ? saved.value.items : []
    if (isFresh(saved) && (items.length >= count || items.length >= saved.value.total)) return undefined
    let cancelled = false
    fetchPastEvents({ q, cat, dia, offset: items.length, limit: count - items.length })
      .then((page) => {
        pastCache.set(key, { value: { items: [...items, ...page.items], total: page.total }, at: Date.now() })
        if (cancelled) return
        setFailedKey('')
        refresh((n) => n + 1)
      })
      .catch(() => {
        if (!cancelled) setFailedKey(key)
      })
    return () => {
      cancelled = true
    }
  }, [key, count, enabled, q, cat, dia])

  const { items, total } = pastCache.get(key)?.value || { items: [], total: 0 }
  const failed = failedKey === key
  return {
    items,
    total,
    loading: enabled && !pastCache.has(key) && !failed,
    loadingMore: pastCache.has(key) && items.length < Math.min(count, total) && !failed,
    failed,
    more: () => {
      setFailedKey('')
      setWanted({ key, count: items.length + PAST_PAGE_SIZE })
    },
  }
}

function savedEvent(slug) {
  const past = [...pastCache.values()].flatMap((entry) => entry.value.items)
  return [...(upcomingCache.value || []), ...past].find((event) => event.slug === slug) || null
}

/** Un evento: si viene de una tarjeta se muestra al instante mientras llega la versión actual. */
export function useEvent(slug) {
  const [state, setState] = useState(() => ({ event: savedEvent(slug), status: 'loading' }))
  const [attempt, setAttempt] = useState(0)

  useEffect(() => {
    let cancelled = false
    fetchPublicEventBySlug(slug)
      .then((event) => {
        if (!cancelled) setState({ event, status: 'ready' })
      })
      .catch((error) => {
        if (cancelled) return
        setState((prev) =>
          error.notFound ? { event: null, status: 'missing' } : { ...prev, status: prev.event ? 'ready' : 'error' },
        )
      })
    return () => {
      cancelled = true
    }
  }, [slug, attempt])

  const retry = useCallback(() => {
    setState((prev) => ({ ...prev, status: 'loading' }))
    setAttempt((n) => n + 1)
  }, [])
  return { ...state, retry }
}
