import { lazy, Suspense, useEffect, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { SectionHeader } from '../city/SectionHeader.jsx'
import { Container } from '../ui/Container.jsx'
import { RevealOnScroll } from '../home/RevealOnScroll.jsx'
import { fetchCivicHome } from '../../services/civicService.js'
import { PollCard } from './PollCard.jsx'
import { ReportCTA } from './ReportCTA.jsx'
import { ReportTracker } from './ReportTracker.jsx'
const ReportWizard = lazy(() =>
  import('./ReportWizard.jsx').then((m) => ({ default: m.ReportWizard })),
)

export function HomeParticipation() {
  const [params, setParams] = useSearchParams()
  const [data, setData] = useState({ categories: [], allCategories: [], poll: null })
  const [open, setOpen] = useState(false)
  const [category, setCategory] = useState('')
  const [trackCode, setTrackCode] = useState('')

  useEffect(() => {
    let cancelled = false
    fetchCivicHome().then((res) => {
      if (!cancelled) setData(res)
    })
    return () => {
      cancelled = true
    }
  }, [])

  useEffect(() => {
    if (params.get('reporte') === '1') {
      setOpen(true)
      setCategory(params.get('categoria') || '')
    }
  }, [params])

  function openWith(slug) {
    setCategory(slug || '')
    setOpen(true)
  }

  return (
    <section id="participa" className="city-section" aria-labelledby="titulo-participa-inicio">
      <Container>
        <SectionHeader
          titleId="titulo-participa-inicio"
          title="Tu voz"
          highlight="mejora Trancas."
          description="Reportá problemas del barrio, opiná en encuestas y seguí cómo se resuelve cada pedido."
        />
        <div className="home-pair mt-8 grid gap-[18px] min-[1200px]:grid-cols-[1.35fr_1fr]">
          <RevealOnScroll>
            <ReportCTA
              categories={data.categories}
              onCategory={(slug) => openWith(slug)}
              onOpen={() => openWith('')}
              trackSlot={
                <div className="flex flex-col gap-2 min-[520px]:flex-row min-[520px]:items-center">
                  <label className="min-w-0 flex-1">
                    <span className="sr-only">Seguí tu reporte</span>
                    <input
                      value={trackCode}
                      onChange={(e) => setTrackCode(e.target.value)}
                      placeholder="Seguí tu reporte"
                      className="min-h-11 w-full rounded-full border border-transparent bg-white px-4 text-base"
                    />
                  </label>
                  <a href={`/participa?code=${encodeURIComponent(trackCode)}`} className="text-sm font-semibold text-city-blue">
                    N.º de reporte →
                  </a>
                </div>
              }
            />
          </RevealOnScroll>
          <RevealOnScroll delayMs={80}>
            <PollCard poll={data.poll} />
          </RevealOnScroll>
        </div>
        {trackCode ? (
          <div className="mt-4">
            <ReportTracker initialCode={trackCode} compact />
          </div>
        ) : null}
      </Container>
      {open ? (
        <Suspense fallback={null}>
          <ReportWizard
            open={open}
            initialCategory={category}
            categories={data.allCategories?.length ? data.allCategories : data.categories}
            onClose={() => {
              setOpen(false)
              if (params.get('reporte')) {
                params.delete('reporte')
                params.delete('categoria')
                setParams(params, { replace: true })
              }
            }}
            onTrack={(code) => {
              setOpen(false)
              setTrackCode(code)
            }}
          />
        </Suspense>
      ) : null}
    </section>
  )
}
