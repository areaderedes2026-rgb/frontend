import { NEWS_ORDERS } from '../../data/newsOrders.js'
import { NewsIcon } from './NewsIcon.jsx'

const MAX_CHIPS = 6

export function NewsFilterBar({ categories, filters, loading, onChange, onOpenFilters }) {
  const chips = categories.filter((c) => c.chip).slice(0, MAX_CHIPS)
  const selected = categories.find((c) => c.slug === filters.cat)
  // Un tema elegido desde "Más temas" se suma como chip para que se vea qué está filtrando.
  if (selected && !chips.includes(selected)) chips.push(selected)
  const active = [filters.mes, filters.cat, filters.orden !== 'recientes'].filter(Boolean).length

  return (
    <div className="nt-fbar">
      <div className="nt-w nt-fbar__in">
        <button type="button" className="nt-chip nt-only-m" aria-haspopup="dialog" onClick={onOpenFilters}>
          <NewsIcon name="filter" size={16} />
          Filtros{active ? ` (${active})` : ''}
        </button>
        <div className="nt-chips" role="group" aria-label="Filtrar por categoría">
          <button type="button" className="nt-chip" aria-pressed={!filters.cat} onClick={() => onChange({ cat: '' })}>
            Todo
          </button>
          {loading
            ? [70, 72, 70, 94, 80, 90].map((width, i) => (
                <span key={i} className="nt-chip nt-sk" style={{ width }} aria-hidden="true" />
              ))
            : chips.map((c) => (
                <button
                  key={c.slug}
                  type="button"
                  className="nt-chip"
                  aria-pressed={filters.cat === c.slug}
                  onClick={() => onChange({ cat: filters.cat === c.slug ? '' : c.slug })}
                >
                  {c.name}
                </button>
              ))}
          <button type="button" className="nt-chip" aria-haspopup="dialog" onClick={onOpenFilters}>
            Más temas <NewsIcon name="down" size={14} />
          </button>
        </div>
        <label className="nt-sel nt-only-d">
          <span className="sr-only">Ordenar</span>
          <select value={filters.orden} onChange={(event) => onChange({ orden: event.target.value })}>
            {NEWS_ORDERS.map((o) => (
              <option key={o.value} value={o.value}>
                {o.label}
              </option>
            ))}
          </select>
          <NewsIcon name="down" size={16} />
        </label>
        <div className="nt-vt nt-only-d" role="group" aria-label="Forma de ver las noticias">
          {[
            ['grilla', 'grid', 'Ver en grilla'],
            ['lista', 'list', 'Ver en lista'],
          ].map(([value, icon, label]) => (
            <button
              key={value}
              type="button"
              aria-label={label}
              aria-pressed={filters.vista === value}
              onClick={() => onChange({ vista: value }, { keepPage: true })}
            >
              <NewsIcon name={icon} size={16} />
            </button>
          ))}
        </div>
      </div>
    </div>
  )
}
