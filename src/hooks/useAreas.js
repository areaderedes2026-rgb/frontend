import { useCallback, useEffect, useState } from 'react'
import { publicProfile } from '../data/areaCatalog.js'
import { fetchAreaOfficesPublic } from '../services/areaOfficesService.js'
import { fetchAreaProfile } from '../services/areaProfilesService.js'
import { fetchAreaPublicBySlug, fetchAreaTopics, fetchPublicAreas } from '../services/areasService.js'

const TTL_MS = 5 * 60 * 1000
const list = { data: null, at: 0, pending: null }
const details = new Map()

function loadAreas() {
  if (list.data && Date.now() - list.at < TTL_MS) return Promise.resolve(list.data)
  list.pending ||= fetchPublicAreas()
    .then((data) => Object.assign(list, { data, at: Date.now() }).data)
    .finally(() => {
      list.pending = null
    })
  return list.pending
}

/** Lo ya visto aparece al instante y se renueva si pasaron cinco minutos. */
export function useAreas() {
  const [state, setState] = useState(() => ({ data: list.data, failed: false }))
  const [attempt, setAttempt] = useState(0)

  useEffect(() => {
    let cancelled = false
    loadAreas()
      .then((data) => {
        if (!cancelled) setState((prev) => (prev.data === data ? prev : { data, failed: false }))
      })
      .catch(() => {
        if (!cancelled) setState((prev) => ({ ...prev, failed: !prev.data }))
      })
    return () => {
      cancelled = true
    }
  }, [attempt])

  const retry = useCallback(() => {
    setState({ data: null, failed: false })
    setAttempt((n) => n + 1)
  }, [])
  return { areas: state.data || [], loading: !state.data && !state.failed, failed: state.failed, retry }
}

/** Servicios, trámites, oficinas y escuelas de cada área. Si no llegan, el listado anda igual. */
export function useAreaTopics() {
  const [topics, setTopics] = useState({})
  useEffect(() => {
    let cancelled = false
    fetchAreaTopics()
      .then((items) => {
        if (!cancelled) setTopics(Object.fromEntries(items.map((item) => [item.slug, item])))
      })
      .catch(() => {})
    return () => {
      cancelled = true
    }
  }, [])
  return topics
}

async function loadArea(slug) {
  const [area, profile, offices] = await Promise.all([fetchAreaPublicBySlug(slug), fetchAreaProfile(slug).catch((error) => ({ error })), fetchAreaOfficesPublic(slug).catch(() => [])])
  if (!area) return null
  if (profile?.error) throw profile.error
  const data = { area, profile: publicProfile(slug, profile), offices }
  details.set(slug, data)
  return data
}

/** Un área completa. Si se viene del listado, el título aparece mientras llega el resto. */
export function useArea(slug) {
  const [state, setState] = useState(() => {
    const known = details.get(slug)
    if (known) return { ...known, status: 'ready' }
    return { area: list.data?.find((item) => item.slug === slug) || null, profile: null, offices: [], status: 'loading' }
  })
  const [attempt, setAttempt] = useState(0)

  useEffect(() => {
    let cancelled = false
    loadArea(slug)
      .then((data) => {
        if (!cancelled) setState(data ? { ...data, status: 'ready' } : { area: null, profile: null, offices: [], status: 'missing' })
      })
      .catch(() => {
        if (!cancelled) setState((prev) => (prev.profile ? prev : { ...prev, status: 'error' }))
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
