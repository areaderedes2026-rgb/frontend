import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { SectionHeader } from '../city/SectionHeader.jsx'
import { Container } from '../ui/Container.jsx'
import { RevealOnScroll } from '../home/RevealOnScroll.jsx'
import { fetchTourismGuide } from '../../services/tourismGuideService.js'
import { ROUTES } from '../../utils/constants.js'
import { BentoGrid } from './BentoGrid.jsx'

export function HomeDiscoverTrancas() {
  const [tiles, setTiles] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let cancelled = false
    fetchTourismGuide()
      .then((g) => {
        if (!cancelled) setTiles(g.tiles || [])
      })
      .finally(() => {
        if (!cancelled) setLoading(false)
      })
    return () => {
      cancelled = true
    }
  }, [])

  const guideBtn = (
    <Link
      to={ROUTES.turismo}
      className="hidden min-h-11 items-center rounded-full bg-city-ink px-5 text-sm font-semibold text-white min-[1200px]:inline-flex"
    >
      Guía turística
    </Link>
  )

  return (
    <section id="descubri" className="scroll-mt-28 bg-city-bg py-12 sm:py-16 lg:py-20" aria-labelledby="titulo-descubri">
      <Container>
        <SectionHeader
          titleId="titulo-descubri"
          title="Descubrí"
          highlight="Trancas."
          action={guideBtn}
          showActionOnMobile={false}
        />
        <RevealOnScroll>
          <div className="mt-8">
            <BentoGrid tiles={tiles} loading={loading} />
          </div>
        </RevealOnScroll>
        <Link
          to={ROUTES.turismo}
          className="mt-6 flex min-h-12 w-full items-center justify-center rounded-full bg-city-ink text-sm font-semibold text-white min-[1200px]:hidden"
        >
          Ver guía turística →
        </Link>
      </Container>
    </section>
  )
}
