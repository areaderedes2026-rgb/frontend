import { useEffect, useRef, useState } from 'react'
import { fetchPublicWorks } from '../../services/worksService.js'
import { fetchPublicMap } from '../../services/mapPlacesService.js'
import { fetchPublicEvents } from '../../services/eventsService.js'
import { fetchTourismPlacesPublic } from '../../services/tourismPlacesService.js'
import { fetchGastronomicCatalogContent } from '../../services/gastronomicCatalogService.js'
import { fetchLodgingCatalogContent } from '../../services/lodgingCatalogService.js'
import { getActiveGastronomyVenues } from '../../data/gastronomicCatalogContent.js'
import { getActiveLodgingVenues } from '../../data/lodgingCatalogContent.js'
import { mergeGuideMap } from '../../utils/tourismMapLayers.js'
import { Container } from '../ui/Container.jsx'
import { SectionHeader } from '../city/SectionHeader.jsx'
import { InteractiveMap } from './InteractiveMap.jsx'

export function HomeMapSection() {
  const ref = useRef(null)
  const [ready, setReady] = useState(false)
  const [data, setData] = useState({ places: [], categories: [] })
  const [works, setWorks] = useState([])
  const [events, setEvents] = useState([])

  useEffect(() => {
    const el = ref.current
    if (!el) return undefined
    const obs = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setReady(true)
          obs.disconnect()
        }
      },
      { rootMargin: '300px' },
    )
    obs.observe(el)
    return () => obs.disconnect()
  }, [])

  useEffect(() => {
    if (!ready) return undefined
    let cancelled = false
    Promise.all([
      fetchPublicMap(),
      fetchPublicWorks(),
      fetchPublicEvents(),
      fetchTourismPlacesPublic().catch(() => []),
      fetchGastronomicCatalogContent().catch(() => ({})),
      fetchLodgingCatalogContent().catch(() => ({})),
    ])
      .then(([map, w, ev, attractions, gastro, lodging]) => {
        if (cancelled) return
        setData(
          mergeGuideMap({
            basePlaces: map.places || [],
            baseCategories: map.categories || [],
            attractions: Array.isArray(attractions) ? attractions : [],
            gastronomy: getActiveGastronomyVenues(gastro),
            lodging: getActiveLodgingVenues(lodging),
          }),
        )
        setWorks(Array.isArray(w) ? w : [])
        setEvents(Array.isArray(ev) ? ev : [])
      })
      .catch(() => {})
    return () => {
      cancelled = true
    }
  }, [ready])

  return (
    <section id="mapa" className="scroll-mt-28 bg-city-bg py-12 sm:py-16 lg:py-20" aria-labelledby="titulo-mapa-inicio">
      <Container>
        <SectionHeader
          title="Todo Trancas"
          highlight="en un mapa."
          titleId="titulo-mapa-inicio"
          description="Activá las capas que necesites y encontrá cualquier lugar del municipio en segundos."
        />
      </Container>
      <div ref={ref} className="mt-8">
        <Container>
          {ready ? (
            <InteractiveMap
              variant="embed"
              places={data.places || []}
              categories={data.categories || []}
              works={works}
              events={events}
            />
          ) : (
            <div className="grid gap-[18px] min-[1200px]:grid-cols-[360px_1fr]">
              <div className="hidden h-[620px] rounded-[28px] bg-white min-[1200px]:block" />
              <div className="city-media-skeleton h-[min(70svh,560px)] rounded-[24px] min-[1200px]:h-[620px] min-[1200px]:rounded-[28px]" />
            </div>
          )}
          <p className="mt-3">
            <a href="/mapa" className="text-sm font-semibold text-city-blue min-[1200px]:hidden">
              Ver lista de lugares
            </a>
          </p>
        </Container>
      </div>
    </section>
  )
}
