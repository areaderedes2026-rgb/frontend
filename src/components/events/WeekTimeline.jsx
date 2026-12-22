import { useState } from 'react'
import { dayKeyAr, formatWeekdayShort, formatEventDayNum } from '../../utils/eventTime.js'
import { EventCard } from './EventCard.jsx'

export function WeekTimeline({ columns = [], alertsCard = null }) {
  const [openDays, setOpenDays] = useState(() => new Set())

  const cells = columns.length + (columns.length < 4 && alertsCard ? 1 : 0)

  return (
    <div className="relative" style={{ '--agenda-columnas': Math.max(2, cells) }}>
      <div className="agenda-timeline-line pointer-events-none absolute top-[28px] right-2 left-2 hidden h-px border-t border-dashed border-city-border min-[1200px]:block" aria-hidden />
      <div className="grid gap-[18px] min-[768px]:grid-cols-2 min-[1200px]:grid-cols-[repeat(var(--agenda-columnas),minmax(0,1fr))]">
        {columns.map((col, i) => {
          const isToday = col.key === dayKeyAr()
          const extra = col.events.slice(1)
          const open = openDays.has(col.key)
          const weekday = formatWeekdayShort(`${col.key}T12:00:00-03:00`)
          return (
            <div
              key={col.key}
              className="agenda-col min-w-0"
              style={{ animationDelay: `${80 + i * 70}ms` }}
            >
              <div className="relative z-10 mb-4 flex items-center gap-3">
                <time
                  dateTime={col.key}
                  className={`flex h-14 w-14 items-center justify-center rounded-[18px] text-[22px] font-bold ${
                    isToday
                      ? 'agenda-today-halo bg-city-blue text-white'
                      : 'bg-white text-city-ink shadow-city-card'
                  }`}
                >
                  {formatEventDayNum(`${col.key}T12:00:00-03:00`)}
                </time>
                <p className="text-xs font-bold uppercase tracking-[0.14em] text-city-muted">
                  {isToday ? `HOY · ${weekday}` : weekday}
                </p>
              </div>
              <EventCard
                event={col.events[0]}
                extraCount={!open ? extra.length : 0}
                onMore={() => setOpenDays((prev) => new Set(prev).add(col.key))}
              />
              {open && extra.length ? (
                <div className="mt-3 space-y-3 motion-safe:animate-[city-search-in_220ms_var(--ease-city)]">
                  {extra.map((ev) => (
                    <EventCard key={ev.id} event={ev} />
                  ))}
                </div>
              ) : null}
            </div>
          )
        })}
        {columns.length < 4 && alertsCard ? (
          <div className="agenda-col min-w-0 min-[768px]:col-span-1" style={{ animationDelay: `${80 + columns.length * 70}ms` }}>
            <div className="mb-4 hidden h-14 min-[1200px]:block" />
            {alertsCard}
          </div>
        ) : null}
      </div>
    </div>
  )
}
