import { useState } from 'react'
import { Link } from 'react-router-dom'
import { ROUTES } from '../../utils/constants.js'
import { addDays, dayKeyAr, occursOn, whenLabel } from '../../utils/eventTime.js'
import { SectionHeader } from '../city/SectionHeader.jsx'
import { CalendarSync } from '../events/CalendarSync.jsx'
import { DayStrip } from '../events/DayStrip.jsx'
import { EventWideCard } from '../events/EventCard.jsx'
import { NewsIcon } from '../news/NewsIcon.jsx'
import { Container } from '../ui/Container.jsx'
import '../news/noticias.css'
import '../events/events.css'

const MAX_EVENTS = 4

function Message({ title, detail, children }) {
  return (
    <div className="nt-home__msg">
      <div>
        <h3>{title}</h3>
        <p>{detail}</p>
      </div>
      {children}
    </div>
  )
}

export function HomeEventsAgenda({ events, loading, failed, onRetry }) {
  const [day, setDay] = useState('')
  const today = dayKeyAr()
  const week = Array.from({ length: 7 }, (_, i) => addDays(today, i))
  const counts = new Map(week.map((key) => [key, events.filter((event) => occursOn(event, key)).length]))
  const matching = day ? events.filter((event) => occursOn(event, day)) : events
  const shown = matching.slice(0, MAX_EVENTS)
  const next = events[0]

  return (
    <section id="agenda" className="city-section" aria-labelledby="titulo-agenda-inicio">
      <Container>
        <SectionHeader
          title="Qué hacer"
          highlight="esta semana."
          titleId="titulo-agenda-inicio"
          showActionOnMobile={false}
          action={
            <Link
              to={ROUTES.events}
              className="inline-flex h-11 min-h-11 items-center rounded-full bg-city-ink px-5 text-sm font-semibold text-white"
            >
              Todos los eventos
            </Link>
          }
        />

        <div className="nt nt-home ev-home">
          <DayStrip days={week} counts={counts} value={day} onChange={setDay} />

          {loading ? (
            <div className="ev-home__grid" aria-hidden="true">
              {[1, 2].map((i) => (
                <div key={i} className="nt-c nt-sk ev-wide--sk" />
              ))}
            </div>
          ) : failed ? (
            <Message title="No pudimos cargar los eventos" detail="Revisá tu conexión y volvé a intentar.">
              <button type="button" className="nt-btn nt-btn--ink" onClick={onRetry}>
                Reintentar
              </button>
            </Message>
          ) : shown.length ? (
            <div key={day} className={`ev-home__grid nt-fade ${shown.length === 1 ? 'ev-home__grid--solo' : ''}`}>
              {shown.map((event) => (
                <EventWideCard key={event.id} event={event} />
              ))}
            </div>
          ) : day && next ? (
            <Message title="No hay eventos ese día" detail={`El próximo es ${next.title}: ${whenLabel(next)}.`}>
              <button type="button" className="nt-btn nt-btn--ink" onClick={() => setDay('')}>
                Ver los próximos
              </button>
            </Message>
          ) : (
            <Message
              title="Por ahora no hay eventos próximos"
              detail="Cuando se confirme una fecha nueva la vas a ver acá."
            >
              <Link to={ROUTES.events} className="nt-btn nt-btn--ink">
                Ver eventos anteriores
              </Link>
            </Message>
          )}

          <div className="ev-home__foot">
            <CalendarSync className="nt-btn ev-btn--line">
              <NewsIcon name="calendar" size={18} /> Sumar la agenda a mi calendario
            </CalendarSync>
            <Link to={ROUTES.events} className="nt-btn nt-btn--ink ev-only-phone">
              Todos los eventos
            </Link>
          </div>
        </div>
      </Container>
    </section>
  )
}
