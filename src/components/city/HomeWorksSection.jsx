import { Link } from 'react-router-dom'
import { ROUTES } from '../../utils/constants.js'
import { Container } from '../ui/Container.jsx'
import { RevealOnScroll } from '../home/RevealOnScroll.jsx'
import { SectionHeader } from './SectionHeader.jsx'
import { WorkCard, WorkCardSkeleton } from './WorkCard.jsx'
import { WorksCarousel } from './WorksCarousel.jsx'

export function HomeWorksSection({ works = [], loading = false }) {
  const items = works.slice(0, 3)
  if (!loading && !items.length) return null

  return (
    <section
      id="obras"
      className="city-section"
      aria-labelledby="titulo-obras-inicio"
    >
      <Container>
        <SectionHeader
          title="Mirá cómo avanza"
          highlight="tu ciudad."
          titleId="titulo-obras-inicio"
          description="Cada obra con su avance, plazo y ubicación. Transparencia en tiempo real."
        />
      </Container>

      {loading && !items.length ? (
        <Container className="mt-8">
          <div className="hidden gap-[18px] min-[1200px]:grid min-[1200px]:grid-cols-3">
            {[0, 1, 2].map((i) => (
              <WorkCardSkeleton key={i} />
            ))}
          </div>
          <div className="min-[1200px]:hidden">
            <WorkCardSkeleton />
          </div>
        </Container>
      ) : (
        <>
          <Container className="mt-8 hidden min-[1200px]:block">
            <div className={`grid gap-[18px] ${items.length === 3 ? 'grid-cols-3' : 'grid-cols-2'}`}>
              {items.map((work, i) => (
                <RevealOnScroll key={work.id} delayMs={i * 80}>
                  <WorkCard work={work} />
                </RevealOnScroll>
              ))}
            </div>
          </Container>
          <Container className="mt-8 hidden min-[768px]:block min-[1200px]:hidden">
            <div className="grid grid-cols-2 gap-[18px]">
              {items.slice(0, 2).map((work, i) => (
                <RevealOnScroll key={work.id} delayMs={i * 80}>
                  <WorkCard work={work} />
                </RevealOnScroll>
              ))}
            </div>
            {items[2] ? (
              <div className="mx-auto mt-[18px] max-w-[calc(50%-9px)]">
                <RevealOnScroll delayMs={160}>
                  <WorkCard work={items[2]} />
                </RevealOnScroll>
              </div>
            ) : null}
          </Container>
          <div className="mt-8 min-[768px]:hidden">
            <div className="pl-4 min-[400px]:pl-5 sm:pl-6">
              <WorksCarousel works={items} />
            </div>
          </div>
        </>
      )}

      <Container className="mt-6">
        <Link
          to={ROUTES.works}
          className="inline-flex h-12 min-h-11 w-full items-center justify-center rounded-full bg-city-ink px-5 text-sm font-semibold text-white min-[768px]:w-auto min-[768px]:px-6"
        >
          Ver todas las obras →
        </Link>
      </Container>
    </section>
  )
}
