import { useEffect, useMemo, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { InteractiveMap } from '../components/map/InteractiveMap.jsx'
import { fetchPublicMap } from '../services/mapPlacesService.js'
import { fetchPublicWorks } from '../services/worksService.js'
import { fetchPublicEvents } from '../services/eventsService.js'

export function MapPage() {
  const [params] = useSearchParams()
  const [data, setData] = useState({ places: [], categories: [] })
  const [works, setWorks] = useState([])
  const [events, setEvents] = useState([])

  useEffect(() => {
    let cancelled = false
    Promise.all([fetchPublicMap(), fetchPublicWorks(), fetchPublicEvents()]).then(([map, w, ev]) => {
      if (cancelled) return
      setData(map)
      setWorks(Array.isArray(w) ? w : [])
      setEvents(Array.isArray(ev) ? ev : [])
    })
    return () => {
      cancelled = true
    }
  }, [])

  const initialSlug = params.get('lugar') || ''
  const initialLayer = params.get('capa') || ''

  const categories = useMemo(() => data.categories || [], [data.categories])

  return (
    <InteractiveMap
      variant="full"
      places={data.places || []}
      categories={categories}
      works={works}
      events={events}
      initialSlug={initialSlug}
      initialLayer={initialLayer}
    />
  )
}
