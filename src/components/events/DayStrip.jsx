import { dayKeyAr, longKeyLabel, weekdayName } from '../../utils/eventTime.js'

/** Los próximos siete días. Tocar el elegido vuelve a mostrar todo. */
export function DayStrip({ days, counts, value, onChange }) {
  const today = dayKeyAr()
  return (
    <div className="ev-strip" role="group" aria-label="Elegir un día">
      {days.map((key) => {
        const count = counts.get(key) || 0
        return (
          <button
            key={key}
            type="button"
            aria-pressed={key === value}
            aria-label={`${longKeyLabel(key)}: ${count ? `${count} ${count === 1 ? 'evento' : 'eventos'}` : 'sin eventos'}`}
            data-has={count > 0 || undefined}
            onClick={() => onChange(key === value ? '' : key)}
          >
            <small>{key === today ? 'Hoy' : weekdayName(key).slice(0, 3)}</small>
            <b>{Number(key.slice(8))}</b>
          </button>
        )
      })}
    </div>
  )
}
