import { startTransition, useCallback, useEffect, useRef, useState } from 'react'
import { fetchGlobalSearch } from '../services/siteSearchService.js'
import { useFdcPublic } from './useFdcPublic.js'

export function useSiteSearch(debounceMs = 200) {
  const { isPublic: includeFdc } = useFdcPublic()
  const [query, setQuery] = useState('')
  const [debounced, setDebounced] = useState('')
  const [items, setItems] = useState([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const reqId = useRef(0)

  useEffect(() => {
    const t = window.setTimeout(() => {
      setDebounced(query.trim())
    }, debounceMs)
    return () => window.clearTimeout(t)
  }, [query, debounceMs])

  useEffect(() => {
    if (debounced.length < 2) {
      const clearId = window.setTimeout(() => {
        setItems([])
        setLoading(false)
        setError('')
      }, 0)
      return () => window.clearTimeout(clearId)
    }

    const ac = new AbortController()
    const id = ++reqId.current
    startTransition(() => {
      setLoading(true)
      setError('')
    })

    fetchGlobalSearch(debounced, ac.signal, { includeFdc })
      .then((res) => {
        if (ac.signal.aborted || reqId.current !== id) return
        setItems(res.items || [])
      })
      .catch((err) => {
        if (ac.signal.aborted || reqId.current !== id) return
        setItems([])
        setError(err?.message || 'error')
      })
      .finally(() => {
        if (ac.signal.aborted || reqId.current !== id) return
        setLoading(false)
      })

    return () => ac.abort()
  }, [debounced, includeFdc])

  const reset = useCallback(() => {
    reqId.current += 1
    setQuery('')
    setDebounced('')
    setItems([])
    setLoading(false)
    setError('')
  }, [])

  return { query, setQuery, items, loading, error, debounced, reset }
}
