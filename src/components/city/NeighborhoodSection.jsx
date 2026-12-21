import { useEffect, useState } from 'react'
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
import { NeighborhoodSelector } from './NeighborhoodSelector.jsx'
import { SectionHeader } from './SectionHeader.jsx'

export function NeighborhoodSection({ events = [], mapContent }) {
  const { content, neighborhoods, selected, setSlug, selectByLocation } = useNeighborhood()
  const [tick, setTick] = useState(0)
  const mapPoints = mapContent?.points || []
  const cityCenter = mapContent?.center || { lat: -26.2312, lng: -65.2818 }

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

  const work = pickWorkForNeighborhood(content.works, selected?.id)
  const alerts = activeAlerts(selected?.alerts)
  const currentAlert = alerts[0] || null
  const origin = selected || cityCenter
  const healthHit = nearestPoint(mapPoints, origin.lat, origin.lng, isHealthMapPoint)
  const hours = healthHit
    ? (content.healthHours || []).find((h) => h.pointId === healthHit.point.id)
    : null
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
    cards.push(
      <InfoCard
        key="work"
        tone="sun"
        icon={<IconCone className="h-5 w-5" />}
        badge={work.status === 'planificada' ? 'Planificada' : 'En obra'}
        badgeTone="sun"
        title={work.title}
        detail={work.summary || (selected ? 'Tu barrio · avance de obra' : 'Obra municipal')}
        footer={
          <div className="mt-3 h-2 overflow-hidden rounded-full bg-[#F1E6C8]" aria-hidden>
            <div
              className="h-full rounded-full bg-city-sun"
              style={{ width: `${work.progress || 0}%` }}
            />
          </div>
        }
      />,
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
  const healthCard = healthHit ? (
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

  const liveMessage = selected
    ? `Mostrando información de ${selected.name}`
    : 'Elegí tu barrio para ver información cercana'

  return (
    <section id="tu-barrio" className="scroll-mt-28 bg-city-bg py-12 sm:py-16 lg:py-20" aria-labelledby="titulo-tu-barrio">
      <Container>
        <SectionHeader
          number={1}
          eyebrow="Personalizado"
          title="Tu barrio,"
          highlight="tu información."
          titleId="titulo-tu-barrio"
          description="Elegí tu barrio y el portal te muestra lo que pasa cerca tuyo: servicios, obras, avisos y eventos."
        />

        <p className="sr-only" aria-live="polite">
          {liveMessage}
        </p>

        <div
          className={`mt-8 grid grid-cols-2 gap-3 min-[768px]:grid-cols-2 min-[768px]:gap-4 min-[1200px]:grid-flow-dense min-[1200px]:grid-cols-[minmax(260px,420px)_repeat(3,minmax(0,1fr))] min-[1200px]:grid-rows-[minmax(230px,auto)_minmax(230px,auto)] min-[1200px]:gap-[18px] ${
            fading ? 'opacity-70' : 'opacity-100'
          } motion-safe:transition-opacity motion-safe:duration-200`}
        >
          <NeighborhoodSelector
            className="order-1 col-span-2 min-[1200px]:col-span-1 min-[1200px]:row-span-2"
            neighborhoods={neighborhoods}
            selected={selected}
            onSelect={setSlug}
            onUseLocation={selectByLocation}
          />

          {cards[0] ? <div className="order-2 min-h-0 h-full">{cards[0]}</div> : null}
          {cards[1] ? <div className="order-3 min-h-0 h-full">{cards[1]}</div> : null}
          {cards[2] ? <div className="order-4 min-h-0 h-full">{cards[2]}</div> : null}

          {healthCard ? <div className="order-5 min-h-0 h-full min-[1200px]:order-6">{healthCard}</div> : null}
          {nearbyEvent ? (
            <EventNearbyCard
              event={nearbyEvent}
              className="order-6 col-span-2 min-[1200px]:order-5 min-[1200px]:col-span-2"
            />
          ) : null}
        </div>
      </Container>
    </section>
  )
}
