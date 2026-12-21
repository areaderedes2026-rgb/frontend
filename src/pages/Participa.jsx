import { lazy, Suspense, useEffect, useMemo, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { Container } from '../components/ui/Container.jsx'
import { SectionHeader } from '../components/city/SectionHeader.jsx'
import { PollCard } from '../components/civic/PollCard.jsx'
import { ReportTracker } from '../components/civic/ReportTracker.jsx'

const ReportWizard = lazy(() =>
  import('../components/civic/ReportWizard.jsx').then((m) => ({ default: m.ReportWizard })),
)
import { fetchCivicHome, fetchCivicPolls } from '../services/civicService.js'
import { listMyReports } from '../utils/civicStorage.js'

export function Participa() {
  const [params] = useSearchParams()
  const [home, setHome] = useState({ allCategories: [], stats: null, poll: null })
  const [polls, setPolls] = useState({ live: [], closed: [] })
  const [open, setOpen] = useState(false)
  const [category, setCategory] = useState('')
  const mine = useMemo(() => listMyReports(), [open])
  const initialCode = params.get('code') || ''

  useEffect(() => {
    fetchCivicHome().then(setHome)
    fetchCivicPolls().then(setPolls)
  }, [])

  useEffect(() => {
    if (params.get('reporte') === '1') {
      setOpen(true)
      setCategory(params.get('categoria') || '')
    }
  }, [params])

  const stats = home.stats

  return (
    <div className="bg-city-bg pb-16 pt-8">
      <Container>
        <SectionHeader
          title="Participá "
          highlight="en Trancas."
          description="Reportá un problema, seguí el pedido y opiná en las encuestas del municipio."
        />

        {stats ? (
          <ul className="mt-8 grid gap-3 min-[768px]:grid-cols-3">
            <li className="rounded-2xl bg-white p-4">
              <p className="text-[12px] font-bold uppercase tracking-wide text-city-muted">Recibidos</p>
              <p className="mt-1 font-display text-3xl font-bold">{stats.received}</p>
            </li>
            <li className="rounded-2xl bg-white p-4">
              <p className="text-[12px] font-bold uppercase tracking-wide text-city-muted">Resueltos</p>
              <p className="mt-1 font-display text-3xl font-bold">{stats.resolved}</p>
            </li>
            <li className="rounded-2xl bg-white p-4">
              <p className="text-[12px] font-bold uppercase tracking-wide text-city-muted">Tiempo promedio</p>
              <p className="mt-1 font-display text-3xl font-bold">
                {stats.avgHours != null ? `${Math.round(stats.avgHours / 24) || 1} d` : '—'}
              </p>
            </li>
          </ul>
        ) : null}

        <div className="mt-8 grid gap-6 min-[1024px]:grid-cols-2">
          <section className="rounded-[24px] bg-[#FDF2DC] p-6">
            <h2 className="font-display text-[26px] font-bold text-city-ink">Hacer un reporte</h2>
            <p className="mt-2 text-[15px] text-city-muted">Foto, ubicación y envío en tres pasos. Guardamos el número en este dispositivo.</p>
            <button
              type="button"
              className="mt-4 inline-flex min-h-12 items-center rounded-full bg-city-ink px-5 text-sm font-semibold text-white"
              onClick={() => setOpen(true)}
            >
              Hacer un reporte →
            </button>
          </section>
          <section id="segui-reporte" className="scroll-mt-28 rounded-[24px] bg-white p-6">
            <h2 className="font-display text-[26px] font-bold text-city-ink">Seguí tu reporte</h2>
            <div className="mt-4">
              <ReportTracker initialCode={initialCode} />
            </div>
          </section>
        </div>

        <section className="mt-8 rounded-[24px] bg-white p-6">
          <h2 className="font-display text-[26px] font-bold text-city-ink">Mis reportes</h2>
          {mine.length === 0 ? (
            <p className="mt-2 text-sm text-city-muted">Todavía no hay reportes guardados en este dispositivo.</p>
          ) : (
            <ul className="mt-3 divide-y divide-city-border">
              {mine.map((r) => (
                <li key={r.code} className="flex min-h-11 items-center justify-between gap-3 py-2">
                  <span className="font-semibold text-city-ink">{r.code}</span>
                  <span className="text-sm text-city-muted">{r.categoryName}</span>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className="mt-8">
          <h2 className="font-display text-[26px] font-bold text-city-ink">Encuestas</h2>
          <div className="mt-4 grid gap-4">
            {(polls.live.length ? polls.live : home.poll ? [home.poll] : []).map((p) => (
              <PollCard key={p.id} poll={p} />
            ))}
            {!polls.live.length && !home.poll ? <PollCard poll={null} /> : null}
          </div>
          {polls.closed.length ? (
            <div className="mt-8">
              <h3 className="text-lg font-bold text-city-ink">Archivo</h3>
              <div className="mt-3 grid gap-4">
                {polls.closed.map((p) => (
                  <PollCard key={p.id} poll={p} />
                ))}
              </div>
            </div>
          ) : null}
        </section>
      </Container>
      {open ? (
        <Suspense fallback={null}>
          <ReportWizard
            open={open}
            initialCategory={category}
            categories={home.allCategories || []}
            onClose={() => setOpen(false)}
            onTrack={() => setOpen(false)}
          />
        </Suspense>
      ) : null}
    </div>
  )
}
