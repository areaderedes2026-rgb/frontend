import { newsDetailPath } from '../../utils/newsUrls.js'
import { Link } from 'react-router-dom'

export function MostRead({ items = [] }) {
  if (!items.length) return null
  return (
    <aside className="rounded-[24px] border border-city-border bg-white p-5">
      <h2 className="text-[11px] font-bold uppercase tracking-[0.18em] text-city-muted">Más leído</h2>
      <ol className="mt-4 space-y-3">
        {items.map((item, i) => (
          <li key={item.id}>
            <Link to={newsDetailPath(item)} className="group flex gap-3">
              <span className="w-6 shrink-0 font-display text-lg font-extrabold text-city-blue">{i + 1}</span>
              <span className="min-w-0 text-[15px] font-semibold leading-snug text-city-ink group-hover:underline">
                {item.title}
              </span>
            </Link>
          </li>
        ))}
      </ol>
    </aside>
  )
}
