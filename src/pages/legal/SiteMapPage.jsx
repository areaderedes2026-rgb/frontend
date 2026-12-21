import { Link } from 'react-router-dom'
import { Container } from '../../components/ui/Container.jsx'
import { usePageSeo } from '../../hooks/usePageSeo.js'
import { SITE_SEARCH_STATIC_ENTRIES } from '../../data/siteSearchStatic.js'
import { useFdcPublic } from '../../hooks/useFdcPublic.js'

export function SiteMapPage() {
  const { isPublic: includeFdc } = useFdcPublic()
  usePageSeo({
    title: 'Mapa del sitio | Municipalidad de Trancas',
    description: 'Índice de páginas públicas del portal oficial de la Municipalidad de Trancas.',
  })

  const entries = SITE_SEARCH_STATIC_ENTRIES.filter((entry) => {
    if (!includeFdc && entry.path === '/fiesta-del-caballo') return false
    return true
  })

  return (
    <section className="city-section">
      <Container className="max-w-3xl">
        <h1 className="font-display text-[clamp(2rem,1.2rem+2.4vw,3.25rem)] font-bold tracking-[-0.03em] text-city-ink">
          Mapa del <span className="text-city-blue">sitio.</span>
        </h1>
        <p className="mt-3 max-w-xl text-[16px] text-city-muted">
          Accesos principales del portal ciudadano.
        </p>
        <ul className="mt-8 divide-y divide-city-border rounded-[28px] bg-white px-5 shadow-city-card">
          {entries.map((entry) => (
            <li key={entry.path}>
              <Link
                to={entry.path}
                className="flex min-h-11 items-center py-3 text-[15px] font-semibold text-city-ink hover:text-city-blue"
              >
                {entry.title}
              </Link>
            </li>
          ))}
        </ul>
      </Container>
    </section>
  )
}
