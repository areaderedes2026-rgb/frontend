import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { useNeighborhood } from '../../context/NeighborhoodContext.jsx'
import {
  activeAlerts,
  formatKm,
  formatWasteDays,
  hasWasteSchedule,
  isHealthMapPoint,
  isPlaceOpen,
  isWasteToday,
  nearestPoint,
  nextWasteWeekday,
  pickNearbyEvent,
  pickWorkForNeighborhood,
} from '../../data/neighborhoodsContent.js'
import { Container } from '../ui/Container.jsx'
import { EventNearbyCard } from './EventNearbyCard.jsx'
import { IconBolt, IconCone, IconHeart, IconTruck } from './cityIcons.jsx'
import { InfoCard } from './InfoCard.jsx'
import { fetchPublicMap } from '../../services/mapPlacesService.js'
import { fetchWorksByNeighborhood, fetchHomeWorks } from '../../services/worksService.js'
import { ROUTES } from '../../utils/constants.js'
import { NeighborhoodSelector } from './NeighborhoodSelector.jsx'
import { SectionHeader } from './SectionHeader.jsx'

export function NeighborhoodSection({ events = [], mapContent }) {
  const { content, neighborhoods, selected, setSlug, selectByLocation } = useNeighborhood()
  const [tick, setTick] = useState(0)
  const [liveWorks, setLiveWorks] = useState([])
  const [saludPlaces, setSaludPlaces] = useState([])
  const mapPoints = mapContent?.points || []
  const cityCenter = mapContent?.center || { lat: -26.2312, lng: -65.2818 }

  useEffect(() => {
    let cancelled = false
    fetchPublicMap()
      .then((data) => {
        if (cancelled) return
        setSaludPlaces((data.places || []).filter((p) => p.categorySlug === 'salud'))
      })
      .catch(() => {
        if (!cancelled) setSaludPlaces([])
      })
    return () => {
      cancelled = true
    }
  }, [])

  useEffect(() => {
    setTick((n) => n + 1)
    const t = window.setTimeout(() => setTick((n) => n + 1), 280)
    return () => window.clearTimeout(t)
  }, [selected?.id])

  const waste = selected?.waste
  const wasteCard = hasWasteSchedule(waste)
    ? {
        title: waste.time ? `Recolección ${waste.time} hs` : 'Recolección',
        detail: [waste.note, formatWasteDays(waste.days)].filter(Boolean).join(' · '),
        today: isWasteToday(waste.days),
        next: nextWasteWeekday(waste.days),
      }
    : null

  useEffect(() => {
    let cancelled = false
    const load = selected?.id
      ? fetchWorksByNeighborhood(selected.id)
      : fetchHomeWorks()
    load
      .then((list) => {
        if (!cancelled) setLiveWorks(Array.isArray(list) ? list : [])
      })
      .catch(() => {
        if (!cancelled) setLiveWorks([])
      })
    return () => {
      cancelled = true
    }
  }, [selected?.id])

  const mappedWorks = liveWorks.map((w) => ({
    ...w,
    neighborhoodIds: w.neighborhoodIds || [],
    summary: w.description,
    progress: w.progress,
  }))
  const work =
    mappedWorks.find((w) => w.status === 'en_ejecucion' || w.status === 'por_inaugurar') ||
    pickWorkForNeighborhood(mappedWorks.length ? mappedWorks : content.works, selected?.id)
  const alerts = activeAlerts(selected?.alerts)
  const currentAlert = alerts[0] || null
  const origin = selected || cityCenter
  const healthPlaces = (saludPlaces.length ? saludPlaces : mapPoints).map((p) => ({
    ...p,
    title: p.name || p.title,
  }))
  const healthHit = nearestPoint(
    healthPlaces,
    origin.lat,
    origin.lng,
    saludPlaces.length ? () => true : isHealthMapPoint,
  )
  const hours =
    healthHit?.point?.hours ||
    (content.healthHours || []).find((h) => h.pointId === healthHit?.point?.id) ||
    null
  const openState = hours ? isPlaceOpen(hours) : null
  const nearbyEvent = pickNearbyEvent(events, selected, mapPoints)

  const fading = tick % 2 === 1

  const cards = []
  if (wasteCard) {
    cards.push(
      <InfoCard
        key="waste"
        tone="blue"
        icon={<IconTruck className="h-5 w-5" />}
        badge={wasteCard.today ? 'Hoy' : wasteCard.next?.short || 'Próximo'}
        badgeTone={wasteCard.today ? 'ok' : 'muted'}
        title={wasteCard.title}
        detail={wasteCard.detail}
      />,
    )
  }
  if (work) {
    const card = (
      <InfoCard
        key="work"
        tone="sun"
        icon={<IconCone className="h-5 w-5" />}
        badge={work.status === 'planificada' ? 'Planificada' : work.status === 'por_inaugurar' ? 'Por inaugurar' : 'En obra'}
        badgeTone="sun"
        title={work.title}
        detail={work.summary || (selected ? 'Tu barrio · avance de obra' : 'Obra municipal')}
        footer={
          work.progress != null ? (
            <div className="mt-3 h-2 overflow-hidden rounded-full bg-[#F1E6C8]" aria-hidden>
              <div
                className="h-full rounded-full bg-city-sun"
                style={{ width: `${work.progress || 0}%` }}
              />
            </div>
          ) : null
        }
      />
    )
    cards.push(
      work.slug ? (
        <Link key="work" to={ROUTES.workDetail(work.slug)} className="block h-full min-w-0">
          {card}
        </Link>
      ) : (
        card
      ),
    )
  }
  if (selected) {
    cards.push(
      <InfoCard
        key="alerts"
        tone="alert"
        icon={<IconBolt className="h-5 w-5" />}
        badge={currentAlert ? 'Corte' : 'Sin avisos'}
        badgeTone={currentAlert ? 'alert' : 'muted'}
        title={currentAlert ? currentAlert.title : 'Servicios normales'}
        detail={
          currentAlert
            ? [currentAlert.detail, currentAlert.startAt].filter(Boolean).join(' · ')
            : 'No hay cortes programados'
        }
      />,
    )
  }
  const healthInner = healthHit ? (
    <InfoCard
      key="health"
      tone="ok"
      icon={<IconHeart className="h-5 w-5" />}
      badge={openState == null ? null : openState ? 'Abierto' : 'Cerrado'}
      badgeTone={openState ? 'ok' : 'muted'}
      title="Salud cerca"
      detail={[healthHit.point.title, formatKm(healthHit.km)].filter(Boolean).join(' · ')}
    />
  ) : null
  const healthCard =
    healthInner && healthHit.point.slug ? (
      <Link key="health" to={`${ROUTES.map}?lugar=${encodeURIComponent(healthHit.point.slug)}`} className="block h-full">
        {healthInner}
      </Link>
    ) : (
      healthInner
    )

  // La grilla se arma según las tarjetas que haya, para no dejar lugares vacíos.
  const tiles = cards.length + (healthCard ? 1 : 0)
  const units = tiles + (nearbyEvent ? 2 : 0)
  const rows = units > 3 ? 2 : 1
  const columns = Math.max(1, Math.ceil(units / rows))
  const eventSpan = rows === 2 && tiles === 3 ? 'min-[1200px]:col-span-3' : 'min-[1200px]:col-span-2'
  const healthSpan = tiles % 2 ? 'col-span-2 min-[1200px]:col-span-1' : ''

  const liveMessage = selected
    ? `Mostrando información de ${selected.name}`
    : 'Elegí tu barrio para ver información cercana'

  return (
    <section id="tu-barrio" className="city-section" aria-labelledby="titulo-tu-barrio">
      <Container>
        <SectionHeader
          title="Tu barrio,"
          highlight="tu información."
          titleId="titulo-tu-barrio"
          description="Elegí tu barrio y el portal te muestra lo que pasa cerca tuyo: servicios, obras, avisos y eventos."
        />

        <p className="sr-only" aria-live="polite">
          {liveMessage}
        </p>

        <div
          className={`mt-8 grid min-w-0 grid-cols-2 gap-3 min-[768px]:grid-cols-2 min-[768px]:gap-4 min-[1200px]:grid-flow-dense min-[1200px]:grid-cols-[minmax(0,420px)_repeat(var(--barrio-columnas),minmax(0,1fr))] min-[1200px]:auto-rows-[minmax(230px,auto)] min-[1200px]:gap-[18px] ${
            fading ? 'opacity-70' : 'opacity-100'
          } motion-safe:transition-opacity motion-safe:duration-200`}
          style={{ '--barrio-columnas': columns }}
        >
          <NeighborhoodSelector
            className={`order-1 col-span-2 min-[1200px]:col-span-1 ${rows === 2 ? 'min-[1200px]:row-span-2' : ''}`}
            neighborhoods={neighborhoods}
            selected={selected}
            onSelect={setSlug}
            onUseLocation={selectByLocation}
          />

          {cards[0] ? <div className="order-2 min-h-0 h-full">{cards[0]}</div> : null}
          {cards[1] ? <div className="order-3 min-h-0 h-full">{cards[1]}</div> : null}
          {cards[2] ? <div className="order-4 min-h-0 h-full">{cards[2]}</div> : null}

          {healthCard ? <div className={`order-5 min-h-0 h-full min-[1200px]:order-6 ${healthSpan}`}>{healthCard}</div> : null}
          {nearbyEvent ? (
            <EventNearbyCard
              event={nearbyEvent}
              className={`order-6 col-span-2 min-[1200px]:order-5 ${eventSpan}`}
            />
          ) : null}
        </div>
      </Container>
    </section>
  )
}
