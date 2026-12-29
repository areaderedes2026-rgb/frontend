import { useCallback, useEffect, useState } from 'react'
import { fetchCivicHome, fetchCivicPolls, fetchCivicReport } from '../services/civicService.js'

const TTL_MS = 60 * 1000
const LOADERS = { inicio: fetchCivicHome, encuestas: fetchCivicPolls }
const cache = new Map()

function load(source) {
  const hit = cache.get(source)
  if (hit?.data && Date.now() - hit.at < TTL_MS) return Promise.resolve(hit.data)
  return LOADERS[source]().then((data) => {
    cache.set(source, { data, at: Date.now() })
    return data
  })
}

/** 'inicio' (tipos, cifras y encuesta principal) o 'encuestas'. Lo ya visto aparece al instante. */
export function useCivic(source) {
  const [state, setState] = useState(() => ({ data: cache.get(source)?.data, failed: false }))
  const [attempt, setAttempt] = useState(0)

  useEffect(() => {
    let cancelled = false
    load(source)
      .then((data) => !cancelled && setState({ data, failed: false }))
      .catch(() => !cancelled && setState((prev) => ({ ...prev, failed: !prev.data })))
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

/** Después de votar, las otras páginas tienen que volver a pedir la encuesta. */
export const forgetCivic = () => cache.clear()

/** status: '' (sin buscar), 'loading', 'ready', 'missing' o 'error'. */
export function useReport(code) {
  const [result, setResult] = useState({ key: '', status: '', report: null })
  const [attempt, setAttempt] = useState(0)
  const key = code ? `${code}#${attempt}` : ''

  useEffect(() => {
    if (!key) return undefined
    let cancelled = false
    fetchCivicReport(code)
      .then((report) => !cancelled && setResult({ key, status: report ? 'ready' : 'missing', report }))
      .catch(() => !cancelled && setResult({ key, status: 'error', report: null }))
    return () => {
      cancelled = true
    }
  }, [code, key])

  const retry = useCallback(() => setAttempt((n) => n + 1), [])
  if (!key) return { status: '', report: null, retry }
  return result.key === key ? { ...result, retry } : { status: 'loading', report: null, retry }
}
