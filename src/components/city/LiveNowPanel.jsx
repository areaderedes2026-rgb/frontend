import { Link } from 'react-router-dom'
import { useNeighborhood } from '../../context/NeighborhoodContext.jsx'
import {
  hasPharmacyRow,
  hasRadioRow,
  hasWasteRow,
} from '../../data/homeLiveContent.js'
import {
  formatWasteDays,
  hasWasteSchedule,
  isWasteToday,
} from '../../data/neighborhoodsContent.js'
import { ROUTES } from '../../utils/constants.js'
import { pickTodayOrNextEvent } from '../../utils/publicEvents.js'
import { formatEventTime, isSameLocalDay } from './cityGreeting.js'
import { IconPlusCircle, IconStar, IconTruck } from './cityIcons.jsx'
import { RadioPlayer } from './RadioPlayer.jsx'

function Row({ icon, tone, kicker, title, meta, to }) {
  const body = (
    <>
      <span
        className={`mt-0.5 inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl ${tone}`}
        aria-hidden
      >
        {icon}
      </span>
      <span className="min-w-0 flex-1">
        <span className="block text-[11px] font-semibold uppercase tracking-[0.12em] text-white/55">
          {kicker}
        </span>
        <span className="block line-clamp-2 text-sm font-semibold leading-snug text-white">{title}</span>
      </span>
      {meta ? (
        <span className="max-w-[5rem] shrink-0 min-[360px]:max-w-[7.5rem] text-right text-xs leading-snug text-white/70">
          {meta}
        </span>
      ) : null}
    </>
  )

  const className =
    'flex min-h-14 items-start gap-3 rounded-2xl px-1 py-2 text-left transition hover:bg-white/6 focus:outline-none focus-visible:ring-2 focus-visible:ring-sky-300'

  if (to) {
    if (String(to).startsWith('http') || String(to).startsWith('#')) {
      return (
        <a href={to} className={className}>
          {body}
        </a>
      )
    }
    return (
      <Link to={to} className={className}>
        {body}
      </Link>
    )
  }

  return <div className={className}>{body}</div>
}

export function LiveNowPanel({ liveContent, events = [], className = '' }) {
  const { selected } = useNeighborhood()
  const event = pickTodayOrNextEvent(events)
  const pharmacyOk = hasPharmacyRow(liveContent?.pharmacy)
  const barrioWaste = selected ? selected.waste : null
  const barrioWasteOk = hasWasteSchedule(barrioWaste)
  const fallbackWasteOk = !selected && hasWasteRow(liveContent?.waste)
  const wastePrompt = !selected
  const radioOk = hasRadioRow(liveContent?.radio)
  const today = event && isSameLocalDay(event.eventDate)
  const time = event ? formatEventTime(event.eventDate) : ''

  return (
    <aside
      id="ahora-en-trancas"
      className={`city-glass-panel w-full min-w-0 max-w-full rounded-[30px] border border-white/12 p-4 text-white shadow-city-card min-[768px]:p-5 min-[1200px]:max-w-[400px] ${className}`}
      aria-label="Ahora en Trancas"
    >
      <div className="mb-3 flex items-center justify-between gap-3">
        <h2 className="flex items-center gap-2 text-sm font-semibold">
          <span className="relative inline-flex h-2.5 w-2.5">
            <span className="absolute inset-0 rounded-full bg-city-ok motion-safe:animate-ping opacity-60" />
            <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-city-ok" />
          </span>
          Ahora en Trancas
        </h2>
        <p className="text-[11px] text-white/55">En vivo</p>
      </div>

      <div className="divide-y divide-white/10">
        {event ? (
          <Row
            icon={<IconStar className="h-4 w-4 text-amber-200" />}
            tone="bg-white/8"
            kicker={today ? `Hoy${time ? ` · ${time}` : ''}` : time || 'Próximo'}
            title={event.title}
            meta={event.place}
            to={event.slug ? ROUTES.eventDetail(event.slug) : ROUTES.events}
          />
        ) : null}

        {pharmacyOk ? (
          <Row
            icon={<IconPlusCircle className="h-4 w-4 text-emerald-200" />}
            tone="bg-emerald-400/15"
            kicker="Farmacia de turno"
            title={liveContent.pharmacy.name}
            meta={
              liveContent.pharmacy.hours
                ? `Abierta ${liveContent.pharmacy.hours}`
                : liveContent.pharmacy.note
            }
          />
        ) : null}

        {wastePrompt ? (
          <Row
            icon={<IconTruck className="h-4 w-4 text-sky-200" />}
            tone="bg-sky-400/15"
            kicker="Recolección"
            title="Elegí tu barrio"
            meta="Para ver el horario"
            to="/#tu-barrio"
          />
        ) : barrioWasteOk ? (
          <Row
            icon={<IconTruck className="h-4 w-4 text-sky-200" />}
            tone="bg-sky-400/15"
            kicker={isWasteToday(barrioWaste.days) ? 'Recolección · Hoy' : 'Recolección'}
            title={
              [selected.name, barrioWaste.time ? `${barrioWaste.time} hs` : '']
                .filter(Boolean)
                .join(' · ') || selected.name
            }
            meta={formatWasteDays(barrioWaste.days) || barrioWaste.note}
            to="/#tu-barrio"
          />
        ) : fallbackWasteOk ? (
          <Row
            icon={<IconTruck className="h-4 w-4 text-sky-200" />}
            tone="bg-sky-400/15"
            kicker="Recolección"
            title={
              [liveContent.waste.zone, liveContent.waste.time].filter(Boolean).join(' · ') ||
              'Recolección'
            }
            meta={liveContent.waste.note}
            to="/#tu-barrio"
          />
        ) : null}

        {radioOk ? (
          <div className="pt-3">
            <RadioPlayer radio={liveContent.radio} />
          </div>
        ) : null}

        {!event && !pharmacyOk && !wastePrompt && !barrioWasteOk && !fallbackWasteOk && !radioOk ? (
          <p className="py-3 text-sm text-white/70">En breve, novedades de la ciudad.</p>
        ) : null}
      </div>
    </aside>
  )
}
