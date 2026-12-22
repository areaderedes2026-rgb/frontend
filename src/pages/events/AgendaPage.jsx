import { useEffect, useMemo, useRef, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { CalendarSync } from '../../components/events/CalendarSync.jsx'
import { EventCalendar } from '../../components/events/EventCalendar.jsx'
import { EventCard, EventWideCard } from '../../components/events/EventCard.jsx'
import { EventDialog } from '../../components/events/EventDialog.jsx'
import { AskCard, SyncCard } from '../../components/events/EventsAside.jsx'
import { EventCardsSkeleton, MainEventSkeleton } from '../../components/events/EventSkeletons.jsx'
import { MainEvent } from '../../components/events/MainEvent.jsx'
import { NewsIcon } from '../../components/news/NewsIcon.jsx'
import { NewsSearch } from '../../components/news/NewsSearch.jsx'
import { EVENT_CATEGORIES } from '../../data/eventCategories.js'
import { useEventDays, usePastEvents, useUpcomingEvents } from '../../hooks/useEvents.js'
import { useScrollMemory } from '../../hooks/useScrollMemory.js'
import { preloadPublicRoute } from '../../routes/publicRoutePreload.js'
import { addDays, dayKeyAr, eventDays, longKeyLabel, occursOn } from '../../utils/eventTime.js'
import { eventMatches, pickMainEvent, sortPublicEventsForDisplay } from '../../utils/publicEvents.js'
import '../../components/news/noticias.css'
import '../../components/events/events.css'

const MAX_MARKED_DAYS = 60

function readFilters(params) {
  const dia = params.get('dia') || ''
  const cat = params.get('cat') || ''
  return {
    q: (params.get('q') || '').slice(0, 120).trim(),
    cat: EVENT_CATEGORIES.some((c) => c.slug === cat) ? cat : '',
    dia: /^\d{4}-\d{2}-\d{2}$/.test(dia) && !Number.isNaN(Date.parse(dia)) ? dia : '',
  }
}

/** Cuántos eventos hay cada día; los de varios días cuentan en todos. */
function countByDay(ranges) {
  const counts = new Map()
  for (const { from, to } of ranges) {
    for (let key = from, n = 0; key <= to && n < MAX_MARKED_DAYS; key = addDays(key, 1), n += 1) {
      counts.set(key, (counts.get(key) || 0) + 1)
    }
  }
  return counts
}

function PastEvents({ past, wide = false }) {
  return (
    <>
      {past.failed ? (
        <p className="nt-found" role="alert">
          No pudimos cargar los eventos anteriores.{' '}
          <button type="button" className="ev-link" onClick={past.more}>
            Reintentar
          </button>
        </p>
      ) : null}

      {past.items.length ? (
        <section aria-labelledby="ev-anteriores" className="ev-past">
          <div className="nt-sec">
            <h2 id="ev-anteriores">Eventos anteriores</h2>
          </div>
          <div className={`nt-grid ev-grid ${wide ? 'ev-grid--past' : ''}`}>
            {past.items.map((event) => (
              <EventCard key={event.id} event={event} sizes="(min-width: 768px) 300px, 112px" />
            ))}
          </div>
          <div className="nt-more">
            {past.items.length < past.total ? (
              <button type="button" className="nt-btn nt-btn--ink" disabled={past.loadingMore} onClick={past.more}>
                {past.loadingMore ? 'Cargando…' : 'Ver más eventos'}
              </button>
            ) : null}
            <small role="status">
              Mostrando {past.items.length} de {past.total}
            </small>
          </div>
        </section>
      ) : null}
    </>
  )
}

export function AgendaPage() {
  const [params, setParams] = useSearchParams()
  const [calendarOpen, setCalendarOpen] = useState(false)
  const contentRef = useRef(null)
  const filters = readFilters(params)
  const filtering = Boolean(filters.q || filters.cat || filters.dia)
  const today = dayKeyAr()

  const { events, loading, failed, retry } = useUpcomingEvents()
  const savedDays = useEventDays()
  const past = usePastEvents({ ...filters, enabled: !filters.dia || filters.dia < today })
  useScrollMemory(!loading && !past.loading)

  useEffect(() => {
    if (!loading) preloadPublicRoute('eventDetail')
  }, [loading])

  const upcoming = useMemo(() => sortPublicEventsForDisplay(events), [events])
  const ranges = useMemo(
    () =>
      savedDays.length
        ? savedDays
        : upcoming.map((event) => ({ ...eventDays(event), categorySlug: event.categorySlug })),
    [savedDays, upcoming],
  )
  const counts = useMemo(
    () => countByDay(filters.cat ? ranges.filter((r) => r.categorySlug === filters.cat) : ranges),
    [ranges, filters.cat],
  )
  // Solo se ofrecen las categorías que tienen algún evento.
  const categories = EVENT_CATEGORIES.filter(
    (c) => c.slug === filters.cat || ranges.some((r) => r.categorySlug === c.slug),
  )

  const shown = upcoming.filter(
    (event) =>
      (!filters.cat || event.categorySlug === filters.cat) &&
      (!filters.dia || occursOn(event, filters.dia)) &&
      (!filters.q || eventMatches(event, filters.q)),
  )
  const main = filtering ? null : pickMainEvent(shown)
  const rest = shown.filter((event) => event !== main)
  const total = shown.length + past.total
  const searching = loading || past.loading
  const nothing = filtering && !searching && !failed && !past.failed && total === 0

  function change(patch) {
    setParams(
      (current) => {
        const next = { ...readFilters(current), ...patch }
        return Object.fromEntries(Object.entries(next).filter(([, value]) => value))
      },
      { replace: true, preventScrollReset: true },
    )
    // Si ya bajó por la página, los resultados nuevos se muestran desde el principio.
    const content = contentRef.current
    if (content && content.getBoundingClientRect().top < 0) {
      content.scrollIntoView({ block: 'start', behavior: 'instant' })
    }
  }

  const clear = () => change({ q: '', cat: '', dia: '' })
  const describe = [
    categories.find((c) => c.slug === filters.cat)?.name,
    filters.dia ? longKeyLabel(filters.dia) : '',
    filters.q ? `“${filters.q}”` : '',
  ].filter(Boolean)

  return (
    <div className="nt">
      <div className="nt-w">
        <header className="nt-head">
          <div>
            <nav aria-label="Migas de pan" className="nt-crumb">
              <Link to="/">Inicio</Link>
              <span aria-hidden="true">/</span>
              <b aria-current="page">Eventos</b>
            </nav>
            <h1>
              Eventos en <span>Trancas.</span>
            </h1>
            <p>Ferias, música, deporte, cultura y actos: qué hacer, cuándo y dónde.</p>
          </div>
          <div>
            <NewsSearch
              value={filters.q}
              onSearch={(q) => change({ q })}
              label="Buscar eventos"
              placeholder="Buscar eventos por nombre o lugar…"
            />
            <CalendarSync className="nt-wa-link ev-sync">
              <NewsIcon name="calendar" size={16} />
              <span>
                Recibí los eventos nuevos · <b>Sumar a mi calendario</b>
              </span>
            </CalendarSync>
          </div>
        </header>
      </div>

      <div ref={contentRef} className="nt-anchor" />
      <div className="nt-fbar">
        <div className="nt-w nt-fbar__in">
          <button
            type="button"
            className="nt-chip ev-only-narrow"
            aria-haspopup="dialog"
            data-on={filters.dia || undefined}
            onClick={() => setCalendarOpen(true)}
          >
            <NewsIcon name="calendar" size={16} /> Calendario
          </button>
          <div className="nt-chips" role="group" aria-label="Filtrar por categoría">
            <button type="button" className="nt-chip" aria-pressed={!filters.cat} onClick={() => change({ cat: '' })}>
              Todos
            </button>
            {categories.map((c) => (
              <button
                key={c.slug}
                type="button"
                className="nt-chip"
                aria-pressed={filters.cat === c.slug}
                onClick={() => change({ cat: filters.cat === c.slug ? '' : c.slug })}
              >
                {c.name}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="nt-w ev-page">
        <div className="nt-main">
          <div key={`${filters.q}|${filters.cat}|${filters.dia}`} className="nt-fade ev-main-col">
            {filtering ? (
              <div className="ev-results">
                <div className="nt-sec">
                  <h2>Resultados</h2>
                  <button type="button" onClick={clear}>
                    Limpiar filtros
                  </button>
                </div>
                <p className="nt-found" role="status">
                  {searching ? 'Buscando…' : `${total} ${total === 1 ? 'evento' : 'eventos'} · ${describe.join(' · ')}`}
                </p>
              </div>
            ) : null}

            {loading ? (
              filtering ? (
                <EventCardsSkeleton />
              ) : (
                <MainEventSkeleton />
              )
            ) : failed ? (
              <div className="nt-c nt-empty" role="alert">
                <h3>No pudimos cargar los eventos</h3>
                <p>Revisá tu conexión y volvé a intentar.</p>
                <button type="button" className="nt-btn nt-btn--ink" onClick={retry}>
                  Reintentar
                </button>
              </div>
            ) : nothing ? (
              <div className="nt-c nt-empty">
                <h3>No encontramos eventos con esa búsqueda</h3>
                <p>Probá con otra palabra, otro día o mirá toda la agenda.</p>
                <button type="button" className="nt-btn nt-btn--ink" onClick={clear}>
                  Ver todos los eventos
                </button>
              </div>
            ) : (
              <>
                {main ? <MainEvent event={main} isNext={main === shown[0]} /> : null}
                {rest.length ? (
                  <section aria-labelledby="ev-proximos">
                    <div className="nt-sec">
                      <h2 id="ev-proximos">{main ? 'Más eventos' : 'Próximos eventos'}</h2>
                    </div>
                    {rest.length < 3 ? (
                      <div className="ev-list">
                        {rest.map((event) => (
                          <EventWideCard key={event.id} event={event} />
                        ))}
                      </div>
                    ) : (
                      <div className="nt-grid ev-grid">
                        {rest.map((event) => (
                          <EventCard key={event.id} event={event} />
                        ))}
                      </div>
                    )}
                  </section>
                ) : null}
                {!filtering && !shown.length ? (
                  <div className="nt-c nt-empty">
                    <h3>Por ahora no hay eventos próximos</h3>
                    <p>Cuando se confirme una fecha nueva la vas a ver acá. Podés sumar la agenda a tu calendario y enterarte primero.</p>
                    <CalendarSync className="nt-btn nt-btn--ink">Sumar a mi calendario</CalendarSync>
                  </div>
                ) : null}
              </>
            )}

            {filtering ? <PastEvents past={past} /> : null}
          </div>

          <aside className="nt-aside" aria-label="Calendario y avisos">
            <section className="nt-c nt-box ev-only-wide" aria-label="Calendario">
              <EventCalendar counts={counts} value={filters.dia} onChange={(dia) => change({ dia })} />
            </section>
            <SyncCard />
            <AskCard />
          </aside>
        </div>
        {filtering ? null : <PastEvents past={past} wide />}
      </div>

      <EventDialog open={calendarOpen} onClose={() => setCalendarOpen(false)} title="Elegí un día">
        <EventCalendar
          counts={counts}
          value={filters.dia}
          onChange={(dia) => {
            change({ dia })
            setCalendarOpen(false)
          }}
        />
      </EventDialog>
    </div>
  )
}
