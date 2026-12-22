import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { DayStrip } from '../events/DayStrip.jsx'
import { EmptyState } from '../events/EmptyState.jsx'
import { EventAlertsCard, eventAlertsHref } from '../events/EventAlertsCard.jsx'
import { EventCard } from '../events/EventCard.jsx'
import { WeekTimeline } from '../events/WeekTimeline.jsx'
import { SectionHeader } from '../city/SectionHeader.jsx'
import { Container } from '../ui/Container.jsx'
import { getApiBase } from '../../utils/apiConfig.js'
import { ROUTES } from '../../utils/constants.js'
import { calendarFeedUrl } from '../../utils/eventIcs.js'
import {
  dayKeyAr,
  eventHasDisplayTime,
  formatEventTime,
  groupEventsByDayAr,
  nextDaysWithEvents,
  weekDayKeys,
} from '../../utils/eventTime.js'

function Skeleton() {
  return (
    <div className="grid gap-[18px] min-[768px]:grid-cols-2 min-[1200px]:grid-cols-4" aria-hidden>
      {Array.from({ length: 4 }).map((_, i) => (
        <div key={i} className="overflow-hidden rounded-[24px]">
          <div className="mb-4 h-14 w-14 rounded-[18px] bg-white" />
          <div className="city-media-skeleton h-[180px] rounded-t-[24px]" />
          <div className="rounded-b-[24px] bg-white p-4">
            <div className="city-media-skeleton h-5 w-4/5 rounded" />
            <div className="city-media-skeleton mt-2 h-4 w-2/3 rounded" />
          </div>
        </div>
      ))}
    </div>
  )
}

function SyncChip() {
  const href = calendarFeedUrl(getApiBase())
  if (!href) return null
  return (
    <a
      href={href}
      className="inline-flex h-11 min-h-11 items-center rounded-full border border-city-border bg-white px-4 text-sm font-semibold text-city-ink"
    >
      Sincronizar con mi calendario
    </a>
  )
}

export function HomeEventsAgenda({ events = [], loading = false }) {
  const list = Array.isArray(events) ? events : []
  const grouped = useMemo(() => groupEventsByDayAr(list), [list])
  const columns = useMemo(() => nextDaysWithEvents(list, 4), [list])
  const weekKeys = useMemo(() => weekDayKeys(new Date(), 7), [])
  const weekDays = weekKeys.map((key) => ({ key }))
  const todayKey = dayKeyAr()
  const [selectedKey, setSelectedKey] = useState(todayKey)

  const selectedEvents = grouped.get(selectedKey) || []
  const upcoming = list.filter((e) => dayKeyAr(e.eventDate) > selectedKey).slice(0, 4)
  const nextHint = list.find((e) => dayKeyAr(e.eventDate) > selectedKey)
  const alerts = eventAlertsHref()
  const feed = calendarFeedUrl(getApiBase())

  function onSwipe(delta) {
    const idx = weekKeys.indexOf(selectedKey)
    if (delta > 40 && idx > 0) setSelectedKey(weekKeys[idx - 1])
    if (delta < -40 && idx < weekKeys.length - 1) setSelectedKey(weekKeys[idx + 1])
  }

  return (
    <section id="agenda" className="city-section" aria-labelledby="titulo-agenda-inicio">
      <Container>
        <SectionHeader
          title="Qué hacer"
          highlight="esta semana."
          titleId="titulo-agenda-inicio"
          showActionOnMobile={false}
          action={
            <div className="flex flex-wrap items-center justify-end gap-2">
              <SyncChip />
              <Link
                to={ROUTES.events}
                className="inline-flex h-11 min-h-11 items-center rounded-full bg-city-ink px-5 text-sm font-semibold text-white"
              >
                Agenda completa
              </Link>
            </div>
          }
        />

        <div className="mt-8 hidden min-[768px]:block">
          {loading ? (
            <Skeleton />
          ) : !columns.length ? (
            <div className={`grid gap-[18px] ${alerts ? 'min-[1200px]:grid-cols-[2fr_1fr]' : ''}`}>
              <EmptyState
                className="flex flex-col items-center justify-center min-[1200px]:min-h-[280px]"
                title="Todavía no hay actividades cargadas para los próximos días"
                detail="Mirá la agenda completa para ver otras fechas."
                action={
                  <Link to={ROUTES.events} className="inline-flex min-h-11 items-center text-sm font-semibold text-city-blue">
                    Ver agenda completa
                  </Link>
                }
              />
              {alerts ? <EventAlertsCard /> : null}
            </div>
          ) : (
            <WeekTimeline
              columns={columns}
              alertsCard={alerts && columns.length < 4 ? <EventAlertsCard /> : null}
            />
          )}
        </div>
      </Container>

      <div className="mt-6 min-[768px]:hidden">
        <Container>
          <DayStrip
            days={weekDays}
            selectedKey={selectedKey}
            onSelect={setSelectedKey}
            eventKeys={new Set(grouped.keys())}
          />
        </Container>
        <Container className="mt-4">
          {loading ? (
            <div className="city-media-skeleton h-[320px] rounded-[24px]" />
          ) : (
            <MobileDay
              selectedKey={selectedKey}
              events={selectedEvents}
              upcoming={upcoming}
              nextHint={nextHint}
              onSwipe={onSwipe}
              feed={feed}
            />
          )}
        </Container>
      </div>
    </section>
  )
}

function MobileDay({ selectedKey, events, upcoming, nextHint, onSwipe, feed }) {
  const [touchX, setTouchX] = useState(null)
  const featured = events[0]
  const rest = events.slice(1)

  return (
    <div
      onTouchStart={(e) => setTouchX(e.changedTouches[0]?.clientX ?? null)}
      onTouchEnd={(e) => {
        if (touchX == null) return
        onSwipe(e.changedTouches[0].clientX - touchX)
        setTouchX(null)
      }}
    >
      <div
        key={selectedKey}
        className="motion-safe:animate-[city-search-in_220ms_var(--ease-city)]"
      >
        {featured ? (
          <EventCard
                event={featured}
                variant="featured"
                kicker={
                  selectedKey === dayKeyAr()
                    ? `HOY${eventHasDisplayTime(featured) ? ` · ${formatEventTime(featured.eventDate)}` : ''}`
                    : eventHasDisplayTime(featured)
                      ? formatEventTime(featured.eventDate)
                      : ''
                }
              />
        ) : (
          <EmptyState
            title="No hay actividades este día"
            detail={nextHint ? `Próximo: ${nextHint.title}` : 'Mirá la agenda completa para otras fechas.'}
            action={
              nextHint ? (
                <Link to={`/agenda/${nextHint.slug || ''}`} className="text-sm font-semibold text-city-blue">
                  Ver próximo evento
                </Link>
              ) : null
            }
          />
        )}
        {rest.length ? (
          <div className="mt-3 space-y-2">
            {rest.map((ev) => (
              <EventCard key={ev.id} event={ev} variant="row" />
            ))}
          </div>
        ) : null}
      </div>

      {upcoming.length ? (
        <div className="mt-8">
          <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-city-muted">Próximos</p>
          <div className="mt-3 space-y-2">
            {upcoming.map((ev) => (
              <EventCard key={ev.id} event={ev} variant="compact" />
            ))}
          </div>
        </div>
      ) : null}

      {eventAlertsHref() ? (
        <div className="mt-4">
          <EventAlertsCard variant="row" />
        </div>
      ) : null}

      {feed ? (
        <a
          href={feed}
          className="mt-4 inline-flex h-12 min-h-11 w-full items-center justify-center rounded-full border border-city-border bg-white text-sm font-semibold"
        >
          Sincronizar calendario
        </a>
      ) : null}
      <Link
        to={ROUTES.events}
        className="mt-3 inline-flex h-12 min-h-11 w-full items-center justify-center rounded-full bg-city-ink text-sm font-semibold text-white"
      >
        Ver agenda completa →
      </Link>
    </div>
  )
}
