import { useCallback, useEffect, useState } from 'react'

/** Carga datos al entrar. `loader` tiene que ser una función estable (definida fuera del componente). */
export function useLoaded(loader) {
  const [state, setState] = useState({ data: null, loading: true, error: '' })

  const reload = useCallback(
    () =>
      loader()
        .then((data) => ({ data, loading: false, error: '' }))
        .catch((error) => ({ data: null, loading: false, error: error.message || 'Probá de nuevo en un rato.' })),
    [loader],
  )

  useEffect(() => {
    let cancelled = false
    reload().then((next) => {
      if (!cancelled) setState(next)
    })
    return () => {
      cancelled = true
    }
  }, [reload])

  const setData = useCallback(
    (patch) => setState((prev) => ({ ...prev, data: { ...prev.data, ...(typeof patch === 'function' ? patch(prev.data) : patch) } })),
    [],
  )

  return { ...state, reload: () => reload().then(setState), setData }
}
