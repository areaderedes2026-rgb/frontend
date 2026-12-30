import { useEffect, useRef } from 'react'
import { Link, useLocation, useSearchParams } from 'react-router-dom'
import { LazyReportWizard } from '../components/civic/LazyReportWizard.jsx'
import { preloadReportWizard } from '../components/civic/loadReportWizard.js'
import { PollCard } from '../components/civic/PollCard.jsx'
import { ReportTracker } from '../components/civic/ReportTracker.jsx'
import { ReportTypes } from '../components/civic/ReportTypes.jsx'
import { useCivic } from '../hooks/useCivic.js'
import { useReportDialog } from '../hooks/useReportDialog.js'
import { averageDays, readReportCode } from '../utils/civicText.js'
import '../components/news/noticias.css'
import '../components/civic/participa.css'

function Stats({ stats }) {
  return (
    <dl className="cv-stats">
      <div>
        <dt>Reportes recibidos</dt>
        <dd>{stats.received}</dd>
      </div>
      <div>
        <dt>Resueltos</dt>
        <dd>{stats.resolved}</dd>
      </div>
      {stats.avgHours == null ? null : (
        <div>
          <dt>Tardan en resolverse</dt>
          <dd>{averageDays(stats.avgHours)}</dd>
        </div>
      )}
    </dl>
  )
}

function Polls({ polls }) {
  const { data, loading, failed, retry } = polls
  if (loading) return <div className="cv-polls" aria-hidden="true"><div className="cv-card nt-sk cv-polls__wait" /></div>
  if (failed) {
    return (
      <div className="nt-home__msg" role="alert">
        <p>No pudimos cargar las encuestas. Revisá tu conexión.</p>
        <button type="button" className="nt-btn nt-btn--ink" onClick={retry}>
          Reintentar
        </button>
      </div>
    )
  }
  return (
    <>
      {data.live.length ? (
        <div className="cv-polls">
          {data.live.map((poll) => (
            <PollCard key={poll.id} poll={poll} />
          ))}
        </div>
      ) : (
        <p className="cv-none">Ahora no hay encuestas abiertas.</p>
      )}
      {data.closed.length ? (
        <>
          <h2 className="cv-h2">Encuestas anteriores</h2>
          <div className="cv-polls">
            {data.closed.map((poll) => (
              <PollCard key={poll.id} poll={poll} />
            ))}
          </div>
        </>
      ) : null}
    </>
  )
}

export function Participa() {
  const [params, setParams] = useSearchParams()
  const { hash } = useLocation()
  const scrolledTo = useRef('')
  const civic = useCivic('inicio')
  const polls = useCivic('encuestas')
  const dialog = useReportDialog()
  const code = readReportCode(params.get('code') || '')

  function track(next) {
    dialog.close()
    setParams({ code: next }, { replace: true, preventScrollReset: true })
  }

  // Lleva al seguimiento o a las encuestas cuando ya cargó todo: antes, la página todavía cambia de alto.
  const ready = !civic.loading && !polls.loading
  const goal = code ? `segui-reporte ${code}` : hash.slice(1)
  useEffect(() => {
    if (!ready || !goal || scrolledTo.current === goal) return undefined
    const timer = setTimeout(() => {
      scrolledTo.current = goal
      const target = document.getElementById(goal.split(' ')[0])
      if (!target) return
      const { top } = target.getBoundingClientRect()
      if (top < 0 || top > window.innerHeight / 2) target.scrollIntoView({ block: 'start', behavior: 'instant' })
    }, 80)
    return () => clearTimeout(timer)
  }, [ready, goal])

  return (
    <div className="nt cv-page">
      <div className="nt-w">
        <header className="nt-head">
          <div>
            <nav aria-label="Migas de pan" className="nt-crumb">
              <Link to="/">Inicio</Link>
              <span aria-hidden="true">/</span>
              <b aria-current="page">Participá</b>
            </nav>
            <h1>
              Tu voz <span>mejora Trancas.</span>
            </h1>
            <p>Avisá lo que hay que arreglar, seguí tu pedido y opiná en las encuestas.</p>
          </div>
          {civic.data?.stats ? <Stats stats={civic.data.stats} /> : null}
        </header>

        <div className="cv-pair">
          <section className="cv-card cv-ask" aria-labelledby="cv-reportar" onPointerEnter={preloadReportWizard}>
            <div>
              <h2 id="cv-reportar">¿Qué querés reportar?</h2>
              <p>Elegí una opción y marcá el lugar en el mapa. Sin registrarte.</p>
              <ReportTypes civic={civic} onChoose={dialog.open} />
            </div>
          </section>
          <section id="segui-reporte" className="nt-c cv-card cv-follow" aria-labelledby="cv-seguir">
            <h2 id="cv-seguir">Seguí tu reporte</h2>
            <p>Escribí el número que te dimos al enviarlo.</p>
            {/* Con otro reporte enviado, la lista de «Mis reportes» se vuelve a leer. */}
            <ReportTracker key={dialog.isOpen ? 'abierta' : 'lista'} code={code} onSearch={track} />
          </section>
        </div>

        <section id="encuestas" aria-labelledby="cv-encuestas">
          <h2 id="cv-encuestas" className="cv-h2">
            Encuestas
          </h2>
          <Polls polls={polls} />
        </section>
      </div>
      <LazyReportWizard dialog={dialog} civic={civic} onTrack={track} />
    </div>
  )
}
