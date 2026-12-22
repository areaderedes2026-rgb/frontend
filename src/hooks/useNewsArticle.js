import { useCallback, useEffect, useState } from 'react'
import {
  fetchNewsById,
  fetchNewsContext,
  getKnownCard,
  newsDetailCache,
} from '../services/newsService.js'

const TTL_MS = 5 * 60 * 1000

function fromCache(id) {
  const saved = newsDetailCache.get(String(id))
  return saved && Date.now() - saved.at < TTL_MS ? saved : null
}

/**
 * Nota completa y su contexto. Mientras llega, `card` trae título y portada si la persona
 * viene de una tarjeta. `status`: loading, ready, missing o error.
 */
export function useNewsArticle(id) {
  const [state, setState] = useState(() => {
    const saved = fromCache(id)
    return { item: saved?.item || null, context: saved?.context || null, status: saved ? 'ready' : 'loading' }
  })
  const [attempt, setAttempt] = useState(0)

  useEffect(() => {
    let cancelled = false
    const update = (patch) => {
      if (!cancelled) setState((current) => ({ ...current, ...patch }))
    }
    const save = (patch) => {
      const key = String(id)
      newsDetailCache.set(key, { at: Date.now(), ...newsDetailCache.get(key), ...patch })
    }
    const saved = fromCache(id)

    if (saved) {
      // Pudo llegar algo entre el render y el efecto (por ejemplo, al corregir la dirección).
      Promise.resolve().then(() =>
        update({ item: saved.item, context: saved.context || null, status: 'ready' }),
      )
    }
    if (!saved?.item) {
      fetchNewsById(id)
        .then((item) => {
          if (item) save({ item, at: Date.now() })
          update(item ? { item, status: 'ready' } : { status: 'missing' })
        })
        .catch(() => update({ status: 'error' }))
    }
    if (!saved?.context) {
      fetchNewsContext(id)
        .then((context) => {
          // Solo se guarda junto a la nota: así la memoria nunca tiene un contexto suelto.
          if (newsDetailCache.has(String(id))) save({ context })
          update({ context })
        })
        .catch(() => {})
    }
    return () => {
      cancelled = true
    }
  }, [id, attempt])

  const retry = useCallback(() => {
    setState((current) => ({ ...current, status: 'loading' }))
    setAttempt((n) => n + 1)
  }, [])

  return { ...state, card: getKnownCard(id), retry }
}
