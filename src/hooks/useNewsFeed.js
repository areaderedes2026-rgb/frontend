import { useCallback, useEffect, useState } from 'react'
import {
  fetchNewsFeed,
  fetchNewsOverview,
  fetchNewsStories,
  newsFeedCache,
  newsOverviewCache,
  newsStoriesCache,
} from '../services/newsService.js'

export const NEWS_PAGE_SIZE = 9
const TTL_MS = 5 * 60 * 1000

/**
 * Tarjetas del listado. Pide solo lo que falta para llegar a `page` y guarda en memoria cada
 * combinación de filtros, para volver de una nota al mismo punto y sin espera.
 */
export function useNewsFeed({ q, cat, mes, orden, page, hideFeatured }) {
  const key = JSON.stringify([q, cat, mes, orden, hideFeatured])
  const needed = page * NEWS_PAGE_SIZE
  const [shown, setShown] = useState(null)
  const [failedKey, setFailedKey] = useState('')
  const [attempt, setAttempt] = useState(0)

  useEffect(() => {
    let cancelled = false
    const saved = newsFeedCache.get(key)
    const fresh = saved && Date.now() - saved.at < TTL_MS
    const offset = fresh ? saved.items.length : 0
    if (fresh && (offset >= needed || offset >= saved.total)) return undefined

    fetchNewsFeed({
      q,
      cat,
      mes,
      orden,
      sinDestacadas: hideFeatured ? '1' : '',
      offset,
      limit: Math.min(600, needed - offset),
    })
      .then((data) => {
        const previous = offset ? newsFeedCache.get(key)?.items || [] : []
        const known = new Set(previous.map((n) => n.id))
        const items = [...previous, ...data.items.filter((n) => !known.has(n.id))]
        const entry = { items, total: data.total, at: Date.now() }
        newsFeedCache.set(key, entry)
        if (cancelled) return
        setShown({ key, ...entry })
        setFailedKey('')
      })
      .catch(() => {
        if (!cancelled) setFailedKey(key)
      })
    return () => {
      cancelled = true
    }
  }, [key, needed, attempt, q, cat, mes, orden, hideFeatured])

  const retry = useCallback(() => {
    setFailedKey('')
    setAttempt((n) => n + 1)
  }, [])

  const entry = newsFeedCache.get(key) || (shown?.key === key ? shown : null)
  const current = entry || shown
  const failed = failedKey === key
  return {
    items: (entry ? entry.items.slice(0, needed) : current?.items) || [],
    total: current?.total || 0,
    loading: !current && !failed,
    refreshing: !entry && Boolean(current) && !failed,
    loadingMore: Boolean(entry) && entry.items.length < Math.min(needed, entry.total) && !failed,
    failed,
    retry,
  }
}

/** Lo guardado si está vigente (pudo llegar entre el render y el efecto); si no, lo pide y lo guarda. */
async function cachedOr(cache, request) {
  if (cache.value && Date.now() - cache.at < TTL_MS) return cache.value
  cache.value = await request()
  cache.at = Date.now()
  return cache.value
}

/** Destacadas, lo más leído, archivo y temas. Si falla, reintenta una vez y avisa con `failed`. */
export function useNewsOverview() {
  const [data, setData] = useState(() => newsOverviewCache.value)

  useEffect(() => {
    let cancelled = false
    let timer = null
    function load(retriesLeft) {
      cachedOr(newsOverviewCache, fetchNewsOverview)
        .then((overview) => {
          if (!cancelled) setData(overview)
        })
        .catch(() => {
          if (cancelled) return
          if (retriesLeft) timer = window.setTimeout(() => load(retriesLeft - 1), 1500)
          else setData((current) => current || { failed: true })
        })
    }
    load(1)
    return () => {
      cancelled = true
      window.clearTimeout(timer)
    }
  }, [])

  return { overview: data, loading: !data }
}

/** Historias del listado; `null` mientras cargan. */
export function useNewsStories() {
  const [stories, setStories] = useState(() => newsStoriesCache.value)

  useEffect(() => {
    let cancelled = false
    cachedOr(newsStoriesCache, fetchNewsStories)
      .then((items) => {
        if (!cancelled) setStories(items)
      })
      .catch(() => {
        if (!cancelled) setStories((current) => current || [])
      })
    return () => {
      cancelled = true
    }
  }, [])

  return stories
}
