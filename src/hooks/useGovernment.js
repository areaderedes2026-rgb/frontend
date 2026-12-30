import { useCallback, useEffect, useState } from 'react'
import { publicConcejo, publicIntendencia, publicLegislador } from '../data/government.js'
import { fetchGovernment } from '../services/governmentService.js'

const READERS = { intendencia: publicIntendencia, concejo: publicConcejo, legislador: publicLegislador }
const seen = new Map()

/** Lo ya visto aparece al instante y se renueva por detrás. */
export function useGovernment(key) {
  const [state, setState] = useState(() => ({ data: seen.get(key) || null, failed: false }))
  const [attempt, setAttempt] = useState(0)

  useEffect(() => {
    let cancelled = false
    fetchGovernment(key)
      .then((content) => {
        const data = READERS[key](content)
        seen.set(key, data)
        if (!cancelled) setState({ data, failed: false })
      })
      .catch(() => {
        if (!cancelled) setState((prev) => ({ ...prev, failed: !prev.data }))
      })
    return () => {
      cancelled = true
    }
  }, [key, attempt])

  const retry = useCallback(() => {
    setState({ data: null, failed: false })
    setAttempt((n) => n + 1)
  }, [])
  return { ...state, retry }
}
