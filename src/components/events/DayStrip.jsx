import { useRef } from 'react'
import { dayKeyAr, formatWeekdayShort, formatEventDayNum } from '../../utils/eventTime.js'

export function DayStrip({ days = [], selectedKey, onSelect, eventKeys = new Set() }) {
  const scroller = useRef(null)

  function onKeyDown(e) {
    const idx = days.findIndex((d) => d.key === selectedKey)
    if (e.key === 'ArrowRight' && idx < days.length - 1) {
      e.preventDefault()
      onSelect(days[idx + 1].key, 'next')
    }
    if (e.key === 'ArrowLeft' && idx > 0) {
      e.preventDefault()
      onSelect(days[idx - 1].key, 'prev')
    }
  }

  return (
    <div
      ref={scroller}
      role="group"
      aria-label="Días de la semana"
      onKeyDown={onKeyDown}
      className="city-chip-scroll -mx-4 flex gap-2 overflow-x-auto px-4 pb-1 min-[400px]:-mx-5 min-[400px]:px-5 sm:-mx-6 sm:px-6"
    >
      {days.map((day) => {
        const active = day.key === selectedKey
        const has = eventKeys.has(day.key)
        const today = day.key === dayKeyAr()
        return (
          <button
            key={day.key}
            type="button"
            aria-pressed={active}
            onClick={() => onSelect(day.key, day.key > selectedKey ? 'next' : 'prev')}
            className={`flex h-[76px] w-[58px] shrink-0 snap-start flex-col items-center justify-center rounded-[18px] text-center transition ${
              active
                ? 'bg-city-blue text-white shadow-[0_10px_24px_-12px_rgba(47,143,224,0.85)]'
                : 'bg-white text-city-ink shadow-city-card'
            }`}
          >
            <span className={`text-[11px] font-bold uppercase ${active ? 'text-white/80' : 'text-city-muted'}`}>
              {today && !active ? 'HOY' : formatWeekdayShort(`${day.key}T12:00:00-03:00`)}
            </span>
            <span className="mt-0.5 text-[20px] font-bold leading-none">
              {formatEventDayNum(`${day.key}T12:00:00-03:00`)}
            </span>
            {has ? (
              <span className={`mt-1 h-1.5 w-1.5 rounded-full ${active ? 'bg-white' : 'bg-city-blue'}`} aria-hidden />
            ) : (
              <span className="mt-1 h-1.5 w-1.5" aria-hidden />
            )}
          </button>
        )
      })}
    </div>
  )
}
