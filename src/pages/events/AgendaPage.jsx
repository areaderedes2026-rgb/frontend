import { useEffect, useMemo, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { EventCard } from '../../components/events/EventCard.jsx'
import { EmptyState } from '../../components/events/EmptyState.jsx'
import { Container } from '../../components/ui/Container.jsx'
import { PageListHeroHeader } from '../../components/shared/PageListHeroHeader.jsx'
import { EVENT_CATEGORIES, eventCategoryMeta } from '../../data/eventCategories.js'
import { fetchPublicEvents } from '../../services/eventsService.js'
import { fetchSitePageBanner } from '../../services/sitePageBannerService.js'
import { getApiBase, isApiConfigured } from '../../utils/apiConfig.js'
import { ROUTES } from '../../utils/constants.js'
import { calendarFeedUrl } from '../../utils/eventIcs.js'
import { MONTH_LABELS, WEEKDAY_LABELS, monthGridDays, startOfMonth } from '../../utils/eventCalendar.js'
import { dayKeyAr, groupEventsByDayAr } from '../../utils/eventTime.js'
import {
  DEFAULT_EVENTS_PAGE_HERO,
  EVENTS_LIST_DEFAULT_HERO_IMAGE,
  mergePageHeroCover,
  pageHeroToHeaderProps,
} from '../../data/pageHeroCoverContent.js'
import { sortPublicEventsForDisplay } from '../../utils/publicEvents.js'

const VIEWS = [
  { id: 'week', label: 'Semana' },
  { id: 'month', label: 'Mes' },
  { id: 'list', label: 'Lista' },
]

export function AgendaPage() {
  const apiEnabled = isApiConfigured()
  const [searchParams] = useSearchParams()
  const [events, setEvents] = useState([])
  const [loading, setLoading] = useState(true)
  const [pageContent, setPageContent] = useState(DEFAULT_EVENTS_PAGE_HERO)
  const [pageContentHydrated, setPageContentHydrated] = useState(!apiEnabled)
  const [view, setView] = useState('month')
  const [category, setCategory] = useState('all')
  const [month, setMonth] = useState(() => startOfMonth(new Date()))
  const [selectedDay, setSelectedDay] = useState(dayKeyAr())
  const [filtersOpen, setFiltersOpen] = useState(false)

  useEffect(() => {
    let cancelled = false
    fetchPublicEvents()
      .then((list) => {
        if (!cancelled) setEvents(Array.isArray(list) ? list : [])
      })
      .catch(() => {
        if (!cancelled) setEvents([])
      })
      .finally(() => {
        if (!cancelled) setLoading(false)
      })
    return () => {
      cancelled = true
    }
  }, [])

  useEffect(() => {
    if (!apiEnabled) return undefined
    let cancelled = false
    fetchSitePageBanner('events')
      .then((content) => {
        if (!cancelled) setPageContent(mergePageHeroCover(DEFAULT_EVENTS_PAGE_HERO, content))
      })
      .catch(() => {
        if (!cancelled) setPageContent(DEFAULT_EVENTS_PAGE_HERO)
      })
      .finally(() => {
        if (!cancelled) setPageContentHydrated(true)
      })
    return () => {
      cancelled = true
    }
  }, [apiEnabled])

  const visible = useMemo(() => {
    const sorted = sortPublicEventsForDisplay(events)
    if (category === 'all') return sorted
    return sorted.filter((e) => e.categorySlug === category)
  }, [events, category])

  const grouped = useMemo(() => groupEventsByDayAr(visible), [visible])
  const days = useMemo(() => monthGridDays(month), [month])
  const feed = calendarFeedUrl(getApiBase())
  const eventId = searchParams.get('eventId')

  const selectedEvents = grouped.get(selectedDay) || []
  const usedCats = EVENT_CATEGORIES.filter((c) => events.some((e) => e.categorySlug === c.slug))
  const chips = usedCats.length ? usedCats : EVENT_CATEGORIES

  const heroImage = pageContent.heroImageUrl?.trim() || EVENTS_LIST_DEFAULT_HERO_IMAGE
  const heroProps = {
    ...(pageContentHydrated ? pageHeroToHeaderProps(pageContent, DEFAULT_EVENTS_PAGE_HERO) : {}),
    imageUrl: pageContentHydrated ? heroImage : '',
    contentReady: pageContentHydrated,
  }

  return (
    <section className="relative -mt-[calc(var(--navbar-h,5rem)+1.5rem)] bg-city-bg pb-16 sm:-mt-[calc(var(--navbar-h,5rem)+2rem)]">
      <PageListHeroHeader {...heroProps} />
      <Container className="relative mt-8">
        <div className="flex flex-col gap-4 min-[768px]:flex-row min-[768px]:items-center min-[768px]:justify-between">
          <div className="flex rounded-full bg-white p-1 shadow-city-card" role="tablist" aria-label="Vista de agenda">
            {VIEWS.map((v) => (
              <button
                key={v.id}
                type="button"
                role="tab"
                aria-selected={view === v.id}
                className={`h-11 min-h-11 rounded-full px-4 text-sm font-semibold ${
                  view === v.id ? 'bg-city-ink text-white' : 'text-city-ink'
                }`}
                onClick={() => setView(v.id)}
              >
                {v.label}
              </button>
            ))}
          </div>
          <div className="flex flex-wrap gap-2">
            {feed ? (
              <a href={feed} className="inline-flex h-11 items-center rounded-full border border-city-border bg-white px-4 text-sm font-semibold">
                Sincronizar calendario
              </a>
            ) : null}
            <button
              type="button"
              className="inline-flex h-11 items-center rounded-full border border-city-border bg-white px-4 text-sm font-semibold min-[768px]:hidden"
              onClick={() => setFiltersOpen(true)}
            >
              Filtros
            </button>
          </div>
        </div>

        <div className="mt-4 hidden min-[768px]:block">
          <FilterChips chips={chips} value={category} onChange={setCategory} />
        </div>

        {view === 'month' ? (
          <div className="mt-6 overflow-hidden rounded-[24px] bg-white p-3 shadow-city-card min-[768px]:p-5">
            <div className="mb-3 flex items-center justify-between">
              <button type="button" className="inline-flex h-11 w-11 items-center justify-center rounded-full" onClick={() => setMonth(startOfMonth(new Date(month.getFullYear(), month.getMonth() - 1, 1)))} aria-label="Mes anterior">
                ‹
              </button>
              <p className="text-sm font-bold">
                {MONTH_LABELS[month.getMonth()]} {month.getFullYear()}
              </p>
              <button type="button" className="inline-flex h-11 w-11 items-center justify-center rounded-full" onClick={() => setMonth(startOfMonth(new Date(month.getFullYear(), month.getMonth() + 1, 1)))} aria-label="Mes siguiente">
                ›
              </button>
            </div>
            <div className="grid grid-cols-7 gap-1 text-center text-[10px] font-bold uppercase tracking-wide text-city-muted min-[768px]:text-[11px]">
              {WEEKDAY_LABELS.map((d) => (
                <span key={d}>{d}</span>
              ))}
            </div>
            <div className="mt-1 grid grid-cols-7 gap-1">
              {days.map((d) => {
                const key = dayKeyAr(d)
                const inMonth = d.getMonth() === month.getMonth()
                const list = grouped.get(key) || []
                const selected = key === selectedDay
                return (
                  <button
                    key={key + d.getMonth()}
                    type="button"
                    onClick={() => setSelectedDay(key)}
                    className={`min-h-10 rounded-xl text-xs font-semibold min-[768px]:min-h-12 ${
                      selected ? 'bg-city-blue text-white' : inMonth ? 'text-city-ink hover:bg-city-blue-soft' : 'text-city-muted/50'
                    }`}
                  >
                    {d.getDate()}
                    {list.length ? (
                      <span className="mt-0.5 flex justify-center gap-0.5">
                        {list.slice(0, 3).map((ev) => (
                          <span key={ev.id} className="h-1.5 w-1.5 rounded-full" style={{ background: selected ? '#fff' : eventCategoryMeta(ev.categorySlug, ev).color }} />
                        ))}
                      </span>
                    ) : null}
                  </button>
                )
              })}
            </div>
            <div className="mt-4 space-y-2">
              {selectedEvents.length ? (
                selectedEvents.map((ev) => <EventCard key={ev.id} event={ev} variant="row" />)
              ) : (
                <p className="py-4 text-center text-sm text-city-muted">No hay actividades este día.</p>
              )}
            </div>
          </div>
        ) : null}

        {view === 'week' || view === 'list' ? (
          <div className="mt-6 space-y-3">
            {loading ? (
              <div className="city-media-skeleton h-40 rounded-[24px]" />
            ) : visible.length ? (
              visible
                .filter((e) => view === 'list' || dayKeyAr(e.eventDate) >= dayKeyAr())
                .slice(0, view === 'week' ? 12 : 80)
                .map((ev) => (
                  <div key={ev.id} className={eventId && String(ev.id) === eventId ? 'rounded-[22px] ring-2 ring-city-blue' : ''}>
                    <EventCard event={ev} variant="compact" />
                  </div>
                ))
            ) : (
              <EmptyState title="No hay eventos publicados" detail="Cuando el municipio cargue actividades, van a aparecer acá." />
            )}
          </div>
        ) : null}

        <p className="mt-8 text-center text-sm">
          <Link to={ROUTES.atencionCiudadano} className="font-semibold text-city-blue">
            ¿Querés sumar un evento comunitario?
          </Link>
        </p>
      </Container>

      {filtersOpen ? (
        <div className="fixed inset-0 z-[80] min-[768px]:hidden">
          <button type="button" className="absolute inset-0 bg-city-ink/40" aria-label="Cerrar filtros" onClick={() => setFiltersOpen(false)} />
          <div className="absolute inset-x-0 bottom-0 rounded-t-3xl bg-white p-4 pb-8">
            <p className="mb-3 text-sm font-bold">Filtrar por categoría</p>
            <FilterChips
              chips={chips}
              value={category}
              onChange={(v) => {
                setCategory(v)
                setFiltersOpen(false)
              }}
            />
          </div>
        </div>
      ) : null}
    </section>
  )
}

function FilterChips({ chips, value, onChange }) {
  const primary = chips.slice(0, 6)
  const rest = chips.slice(6)
  return (
    <div className="city-chip-scroll flex gap-2 overflow-x-auto" role="group" aria-label="Filtrar por categoría">
      <button
        type="button"
        aria-pressed={value === 'all'}
        onClick={() => onChange('all')}
        className={`inline-flex h-11 shrink-0 items-center rounded-full border px-3.5 text-sm font-semibold ${
          value === 'all' ? 'border-city-ink bg-city-ink text-white' : 'border-city-border bg-white'
        }`}
      >
        Todo
      </button>
      {primary.map((c) => (
        <button
          key={c.slug}
          type="button"
          aria-pressed={value === c.slug}
          onClick={() => onChange(c.slug)}
          className={`inline-flex h-11 shrink-0 items-center rounded-full border px-3.5 text-sm font-semibold ${
            value === c.slug ? 'border-city-ink bg-city-ink text-white' : 'border-city-border bg-white'
          }`}
        >
          {c.name}
        </button>
      ))}
      {rest.map((c) => (
        <button
          key={c.slug}
          type="button"
          onClick={() => onChange(c.slug)}
          className="inline-flex h-11 shrink-0 items-center rounded-full border border-city-border bg-white px-3.5 text-sm font-semibold"
        >
          {c.name}
        </button>
      ))}
    </div>
  )
}
