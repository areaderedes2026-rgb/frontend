import { useEffect, useMemo, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { LazyInteractiveMap } from '../components/map/LazyInteractiveMap.jsx'
import { fetchPublicWorks } from '../services/worksService.js'
import { fetchPublicEvents } from '../services/eventsService.js'
import { useGuideMapData } from '../hooks/useGuideMapData.js'

export function MapPage() {
  const [params] = useSearchParams()
  const mapData = useGuideMapData()
  const [works, setWorks] = useState([])
  const [events, setEvents] = useState([])

  useEffect(() => {
    let cancelled = false
    Promise.all([fetchPublicWorks(), fetchPublicEvents().catch(() => [])]).then(([w, ev]) => {
      if (cancelled) return
      setWorks(Array.isArray(w) ? w : [])
      setEvents(Array.isArray(ev) ? ev : [])
    })
    return () => {
      cancelled = true
    }
  }, [])

  const initialSlug = params.get('lugar') || ''
  const initialLayer = params.get('capa') || ''

  const categories = useMemo(() => mapData.categories || [], [mapData.categories])

  return (
    <LazyInteractiveMap
      variant="full"
      places={mapData.places || []}
      categories={categories}
      works={works}
      events={events}
      initialSlug={initialSlug}
      initialLayer={initialLayer}
    />
  )
}
