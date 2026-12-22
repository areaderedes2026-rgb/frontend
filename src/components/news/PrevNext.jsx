import { Link } from 'react-router-dom'
import { newsDetailPath } from '../../utils/newsUrls.js'

export function PrevNext({ prev, next }) {
  if (!prev && !next) return null
  return (
    <nav className="mt-10 grid gap-3 sm:grid-cols-2">
      {prev ? (
        <Link to={newsDetailPath(prev)} className="rounded-[22px] border border-city-border bg-white p-4 hover:border-city-ink/20">
          <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-city-muted">Anterior</p>
          <p className="mt-1 font-semibold text-city-ink">{prev.title}</p>
        </Link>
      ) : (
        <span />
      )}
      {next ? (
        <Link to={newsDetailPath(next)} className="rounded-[22px] border border-city-border bg-white p-4 text-right hover:border-city-ink/20">
          <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-city-muted">Siguiente</p>
          <p className="mt-1 font-semibold text-city-ink">{next.title}</p>
        </Link>
      ) : null}
    </nav>
  )
}
