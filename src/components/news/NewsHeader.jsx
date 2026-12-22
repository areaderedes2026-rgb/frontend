import { Link } from 'react-router-dom'

export function NewsHeader({ onSearchClick }) {
  return (
    <header className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
      <div className="min-w-0">
        <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-city-muted">Municipio</p>
        <h1 className="mt-1 font-display text-[34px] font-extrabold leading-[1.05] tracking-tight text-city-ink sm:text-[42px]">
          Noticias de Trancas
        </h1>
        <p className="mt-2 max-w-xl text-[15px] leading-relaxed text-city-muted">
          Obras, salud, educación, cultura y la vida de cada barrio. Información oficial, actualizada.
        </p>
      </div>
      <button
        type="button"
        onClick={onSearchClick}
        className="inline-flex h-12 items-center justify-between gap-4 rounded-full border border-city-border bg-white px-4 text-sm text-city-muted shadow-sm transition hover:border-city-ink/20 hover:text-city-ink"
      >
        <span>Buscar notas</span>
        <kbd className="hidden rounded-md border border-slate-200 bg-slate-50 px-1.5 py-0.5 text-[11px] font-semibold text-slate-500 sm:inline">
          Ctrl K
        </kbd>
      </button>
      <Link to="/noticias" className="sr-only">
        Recargar listado
      </Link>
    </header>
  )
}
