import { Link } from 'react-router-dom'
import { useWorks } from '../../hooks/useWorks.js'
import { ROUTES } from '../../utils/constants.js'
import { SectionHeader } from '../city/SectionHeader.jsx'
import { Container } from '../ui/Container.jsx'
import { WorksGrid, WorksSkeleton } from './WorkCard.jsx'
import '../news/noticias.css'
import './obras.css'

const MAX_WORKS = 3

export function HomeWorksSection() {
  const { works, loading, failed, retry } = useWorks()
  if (!loading && !failed && !works.length) return null

  return (
    <section id="obras" className="city-section ob-section" aria-labelledby="titulo-obras-inicio">
      <Container>
        <SectionHeader
          title="Mirá cómo avanza"
          highlight="tu ciudad."
          titleId="titulo-obras-inicio"
          showActionOnMobile={false}
          action={
            <Link
              to={ROUTES.works}
              className="inline-flex h-11 min-h-11 items-center rounded-full bg-city-ink px-5 text-sm font-semibold text-white"
            >
              Todas las obras
            </Link>
          }
        />
        <div className="nt nt-home ob-home">
          {loading ? (
            <WorksSkeleton count={2} />
          ) : failed ? (
            <div className="nt-home__msg" role="alert">
              <div>
                <h3>No pudimos cargar las obras</h3>
                <p>Revisá tu conexión y volvé a intentar.</p>
              </div>
              <button type="button" className="nt-btn nt-btn--ink" onClick={retry}>
                Reintentar
              </button>
            </div>
          ) : (
            <WorksGrid works={works.slice(0, MAX_WORKS)} lead />
          )}
          <Link to={ROUTES.works} className="nt-btn nt-btn--ink ob-home__all">
            Todas las obras
          </Link>
        </div>
      </Container>
    </section>
  )
}
