import { useEffect, useMemo, useState } from 'react'
import { useNeighborhood } from '../../context/NeighborhoodContext.jsx'
import { foldText } from '../../data/neighborhoodsContent.js'
import { fetchMapPlaces } from '../../services/mapPlacesService.js'
import { fetchWorksByNeighborhood } from '../../services/worksService.js'
import { placesAround } from '../../utils/nearbyPlaces.js'
import { EventWideCard } from '../events/EventCard.jsx'
import { NeighborhoodCards } from '../neighborhood/NeighborhoodCards.jsx'
import { NeighborhoodPicker } from '../neighborhood/NeighborhoodPicker.jsx'
import { Container } from '../ui/Container.jsx'
import { IconMapPin } from './cityIcons.jsx'
import { SectionHeader } from './SectionHeader.jsx'
import '../news/noticias.css'
import '../neighborhood/barrio.css'

const EVENT_KM = 1.5

/** Los lugares del mapa suman, pero no son imprescindibles: si fallan, el barrio se ve igual. */
function useMapPlaces() {
  const [places, setPlaces] = useState([])

  useEffect(() => {
    let cancelled = false
    fetchMapPlaces()
      .then((data) => !cancelled && setPlaces(data.places || []))
      .catch(() => {})
    return () => {
      cancelled = true
    }
  }, [])

  return places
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
  const places = useMapPlaces()
  const works = useWorks(selected?.id || '')
  const around = useMemo(() => (selected ? placesAround(places, selected) : []), [places, selected])
  const health = around.find((place) => place.categorySlug === 'salud')
  const event = eventNear(events, selected, around)

  if (status === 'ready' && !neighborhoods.length) return null

  return (
    <section id="tu-barrio" className="city-section" aria-labelledby="titulo-tu-barrio">
      <Container>
        <SectionHeader
          title="Tu barrio,"
          highlight="tu información."
          titleId="titulo-tu-barrio"
          description="Elegí tu barrio y mirá su información: avisos, servicios, obras y eventos."
        />
        {status === 'ready' ? (
          <div className="nt tb">
            <p className="sr-only" aria-live="polite">
              {selected ? `Mostrando información de ${selected.name}` : ''}
            </p>
            <NeighborhoodPicker />
            {selected ? (
              <NeighborhoodCards
                key={selected.id}
                hood={selected}
                works={works}
                health={health}
                event={event ? <EventWideCard event={event} /> : null}
              />
            ) : (
              <div className="tb-invite">
                <span>
                  <IconMapPin className="h-7 w-7" />
                </span>
                <h3>Acá vas a ver la información de tu barrio</h3>
                <p>Elegilo una sola vez: queda guardado en este dispositivo.</p>
              </div>
            )}
          </div>
        ) : status === 'error' ? (
          <div className="nt tb-invite tb-down" role="alert">
            <h3>No pudimos cargar los barrios</h3>
            <p>Revisá tu conexión y volvé a intentar.</p>
            <button type="button" className="nt-btn nt-btn--ink" onClick={retry}>
              Reintentar
            </button>
          </div>
        ) : (
          <div className="nt tb" aria-busy="true" aria-label="Cargando los barrios">
            <div className="tb-stage tb-stage--wait" />
            <div className="nt-sk tb-wait" />
          </div>
        )}
      </Container>
    </section>
  )
}
