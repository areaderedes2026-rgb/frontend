import { useEffect, useMemo, useState } from 'react'
import { useNeighborhood } from '../../context/NeighborhoodContext.jsx'
import { foldText } from '../../data/neighborhoodsContent.js'
import { fetchMapPlaces } from '../../services/mapPlacesService.js'
import { fetchWorksByNeighborhood } from '../../services/worksService.js'
import { pickNearest, placesAround } from '../../utils/nearbyPlaces.js'
import { EventWideCard } from '../events/EventCard.jsx'
import { NearbyPlaces } from '../neighborhood/NearbyPlaces.jsx'
import { NeighborhoodCards } from '../neighborhood/NeighborhoodCards.jsx'
import { NeighborhoodPicker } from '../neighborhood/NeighborhoodPicker.jsx'
import { NeighborhoodRadar } from '../neighborhood/NeighborhoodRadar.jsx'
import { Container } from '../ui/Container.jsx'
import { SectionHeader } from './SectionHeader.jsx'
import '../news/noticias.css'
import '../neighborhood/barrio.css'

const CENTER = { lat: -26.2312, lng: -65.2818 }
const EVENT_KM = 1.5
const NO_PLACES = []

function useMapPlaces() {
  const [map, setMap] = useState({ state: 'loading' })
  const [attempt, setAttempt] = useState(0)

  useEffect(() => {
    let cancelled = false
    fetchMapPlaces()
      .then((data) => ({ state: 'ready', places: data.places || [], categories: data.categories || [] }))
      .catch(() => ({ state: 'error' }))
      .then((next) => {
        if (!cancelled) setMap(next)
      })
    return () => {
      cancelled = true
    }
  }, [attempt])

  return {
    ...map,
    retry: () => {
      setMap({ state: 'loading' })
      setAttempt((n) => n + 1)
    },
  }
}

/** Obras en marcha del barrio. Guarda de qué barrio son para no mostrar las del anterior. */
function useWorks(id) {
  const [loaded, setLoaded] = useState({ id: '', items: [] })

  useEffect(() => {
    if (!id) return undefined
    let cancelled = false
    fetchWorksByNeighborhood(id).then((items) => {
      if (!cancelled) setLoaded({ id, items: items.filter((w) => w.status !== 'finalizada').slice(0, 2) })
    })
    return () => {
      cancelled = true
    }
  }, [id])

  return loaded.id === id ? loaded.items : []
}

/** Solo si el evento nombra al barrio o su punto del mapa queda cerca. */
function eventNear(events, hood, around) {
  if (!hood) return null
  const name = foldText(hood.name)
  return events.find((event) => {
    if (foldText(event.place).includes(name)) return true
    const place = event.mapPlaceSlug && around.find((p) => p.slug === event.mapPlaceSlug)
    return Boolean(place) && place.km <= EVENT_KM
  })
}

export function NeighborhoodSection({ events = [] }) {
  const { neighborhoods, selected, status, retry } = useNeighborhood()
  const { state, places = NO_PLACES, categories = NO_PLACES, retry: retryPlaces } = useMapPlaces()
  const works = useWorks(selected?.id || '')
  const [category, setCategory] = useState('')
  const [active, setActive] = useState('')

  const origin = selected || CENTER
  const around = useMemo(() => placesAround(places, origin), [places, origin])
  const shown = useMemo(() => pickNearest(around, category), [around, category])
  const used = categories.filter((c) => around.some((place) => place.categorySlug === c.slug))
  const event = eventNear(events, selected, around)

  if (status === 'ready' && !neighborhoods.length) return null

  return (
    <section id="tu-barrio" className="city-section" aria-labelledby="titulo-tu-barrio">
      <Container>
        <SectionHeader
          title="Tu barrio,"
          highlight="tu información."
          titleId="titulo-tu-barrio"
          description="Elegí tu barrio y mirá qué tenés cerca: servicios, avisos, obras y eventos."
        />
        {status === 'ready' ? (
          <div className="nt tb">
            <p className="sr-only" aria-live="polite">
              {selected ? `Mostrando información de ${selected.name}` : ''}
            </p>
            <div className="tb-stage">
              <NeighborhoodPicker />
              <NeighborhoodRadar
                origin={origin}
                name={selected?.name || 'Centro'}
                around={around}
                shown={shown}
                category={category}
                active={active}
              />
            </div>
            <NearbyPlaces
              state={state}
              name={selected?.name}
              shown={shown}
              categories={used}
              category={category}
              onCategory={setCategory}
              onActive={setActive}
              onRetry={retryPlaces}
            />
            {selected ? (
              <NeighborhoodCards
                key={selected.id}
                hood={selected}
                works={works}
                event={event ? <EventWideCard event={event} /> : null}
              />
            ) : null}
          </div>
        ) : status === 'error' ? (
          <div className="nt tb-near tb-near--msg tb-down" role="alert">
            <h3>No pudimos cargar los barrios</h3>
            <p>Revisá tu conexión y volvé a intentar.</p>
            <button type="button" className="nt-btn nt-btn--ink" onClick={retry}>
              Reintentar
            </button>
          </div>
        ) : (
          <div className="nt tb" aria-busy="true" aria-label="Cargando los barrios">
            <div className="tb-stage tb-stage--wait" />
            <NearbyPlaces state="loading" />
          </div>
        )}
      </Container>
    </section>
  )
}
