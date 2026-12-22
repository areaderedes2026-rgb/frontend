import { useState } from 'react'
import { capital, dayKeyAr, longKeyLabel, monthGrid, monthName, shiftMonth } from '../../utils/eventTime.js'
import { NewsIcon } from '../news/NewsIcon.jsx'

const WEEK = ['L', 'M', 'M', 'J', 'V', 'S', 'D']

/** Mes con los días que tienen eventos marcados. `counts` es un Map de día a cantidad. */
export function EventCalendar({ counts, value, onChange }) {
  const today = dayKeyAr()
  const [month, setMonth] = useState((value || today).slice(0, 7))
  // Si el día se elige desde otro lado, el mes lo acompaña.
  const [lastValue, setLastValue] = useState(value)
  if (value !== lastValue) {
    setLastValue(value)
    if (value) setMonth(value.slice(0, 7))
  }

  return (
    <div className="ev-cal">
      <div className="ev-cal__head">
        <h2 aria-live="polite">
          {capital(monthName(month))} {month.slice(0, 4)}
        </h2>
        <button type="button" aria-label="Mes anterior" onClick={() => setMonth(shiftMonth(month, -1))}>
          <NewsIcon name="left" size={18} />
        </button>
        <button type="button" aria-label="Mes siguiente" onClick={() => setMonth(shiftMonth(month, 1))}>
          <NewsIcon name="arrow" size={18} />
        </button>
      </div>
      <div className="ev-cal__grid">
        {WEEK.map((letter, i) => (
          <small key={i} aria-hidden="true">
            {letter}
          </small>
        ))}
        {monthGrid(month).map((key) => {
          const count = counts.get(key) || 0
          const props = {
            className: 'ev-day',
            'data-out': key.slice(0, 7) !== month || undefined,
            'data-past': key < today || undefined,
            'aria-current': key === today ? 'date' : undefined,
          }
          const day = Number(key.slice(8))
          return count ? (
            <button
              key={key}
              type="button"
              {...props}
              aria-pressed={key === value}
              aria-label={`${longKeyLabel(key)}: ${count} ${count === 1 ? 'evento' : 'eventos'}`}
              onClick={() => onChange(key === value ? '' : key)}
            >
              {day}
            </button>
          ) : (
            <span key={key} {...props}>
              {day}
            </span>
          )
        })}
      </div>
      <p className="ev-cal__foot">
        {value ? (
          <button type="button" onClick={() => onChange('')}>
            Ver todos los días
          </button>
        ) : (
          'Tocá un día marcado para ver sus eventos.'
        )}
      </p>
    </div>
  )
}
