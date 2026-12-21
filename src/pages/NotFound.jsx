import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { Container } from '../components/ui/Container.jsx'
import { usePageSeo } from '../hooks/usePageSeo.js'
import { useSiteSearch } from '../hooks/useSiteSearch.js'
import { ROUTES } from '../utils/constants.js'

export function NotFound() {
  usePageSeo({
    title: 'Página no encontrada | Municipalidad de Trancas',
    description: 'La dirección no existe o fue movida. Buscá en el portal oficial de Trancas.',
  })
  const { query, setQuery, items, loading } = useSiteSearch(180)
  const [focused, setFocused] = useState(false)
  const showResults = focused && query.trim().length >= 2

  const shortcuts = useMemo(
    () => [
      { to: ROUTES.home, label: 'Inicio' },
      { to: ROUTES.news, label: 'Noticias' },
      { to: ROUTES.services, label: 'Trámites' },
      { to: ROUTES.participa, label: 'Participá' },
      { to: ROUTES.map, label: 'Mapa' },
      { to: ROUTES.atencionCiudadano, label: 'Atención al vecino' },
    ],
    [],
  )

  return (
    <section className="city-section">
      <Container className="max-w-2xl text-center">
        <p className="text-[12px] font-bold uppercase tracking-[0.16em] text-city-muted">Error 404</p>
        <h1 className="mt-2 font-display text-[clamp(2rem,1.2rem+2.6vw,3.4rem)] font-bold tracking-[-0.03em] text-city-ink">
          No encontramos <span className="text-city-blue">esa página.</span>
        </h1>
        <p className="mx-auto mt-4 max-w-md text-[16px] leading-relaxed text-city-muted">
          La dirección no existe o cambió. Probá el buscador o entrá por un acceso principal.
        </p>

        <div className="relative mx-auto mt-8 max-w-lg text-left">
          <label className="sr-only" htmlFor="buscador-404">
            Buscar en el sitio
          </label>
          <input
            id="buscador-404"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onFocus={() => setFocused(true)}
            onBlur={() => window.setTimeout(() => setFocused(false), 180)}
            placeholder="Buscar noticias, trámites, lugares…"
            className="min-h-12 w-full rounded-full border border-city-border bg-white px-5 text-base shadow-city-card"
          />
          {showResults ? (
            <ul
              className="absolute z-20 mt-2 max-h-72 w-full overflow-auto rounded-[22px] bg-white p-2 shadow-city-card"
              aria-live="polite"
            >
              {loading ? <li className="px-3 py-2 text-sm text-city-muted">Buscando…</li> : null}
              {!loading && items.length === 0 ? (
                <li className="px-3 py-2 text-sm text-city-muted">No hay resultados para esa búsqueda.</li>
              ) : null}
              {items.slice(0, 8).map((item) => (
                <li key={`${item.kind}-${item.id}`}>
                  <Link
                    to={item.path}
                    className="flex min-h-11 items-center rounded-xl px-3 text-sm font-semibold text-city-ink hover:bg-city-blue-soft"
                  >
                    {item.title}
                  </Link>
                </li>
              ))}
            </ul>
          ) : null}
        </div>

        <nav aria-label="Accesos principales" className="mt-8 flex flex-wrap justify-center gap-2">
          {shortcuts.map((item) => (
            <Link
              key={item.to}
              to={item.to}
              className="inline-flex min-h-11 items-center rounded-full bg-city-ink px-4 text-sm font-semibold text-white"
            >
              {item.label}
            </Link>
          ))}
        </nav>
      </Container>
    </section>
  )
}
