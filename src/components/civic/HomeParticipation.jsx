import { useNavigate } from 'react-router-dom'
import { useCivic } from '../../hooks/useCivic.js'
import { useReportDialog } from '../../hooks/useReportDialog.js'
import { ROUTES } from '../../utils/constants.js'
import { SectionHeader } from '../city/SectionHeader.jsx'
import { RevealOnScroll } from '../home/RevealOnScroll.jsx'
import { Container } from '../ui/Container.jsx'
import { LazyReportWizard } from './LazyReportWizard.jsx'
import { preloadReportWizard } from './loadReportWizard.js'
import { PhoneMockup } from './PhoneMockup.jsx'
import { PollCard } from './PollCard.jsx'
import { ReportTracker } from './ReportTracker.jsx'
import { ReportTypes } from './ReportTypes.jsx'
import '../news/noticias.css'
import './participa.css'

const MAX_TYPES = 4

export function HomeParticipation() {
  const navigate = useNavigate()
  const civic = useCivic('inicio')
  const dialog = useReportDialog()
  const poll = civic.data?.poll
  const track = (code) => navigate(`${ROUTES.participa}?code=${code}#segui-reporte`)

  return (
    <section id="participa" className="city-section" aria-labelledby="titulo-participa-inicio">
      <Container>
        <SectionHeader
          titleId="titulo-participa-inicio"
          title="Tu voz"
          highlight="mejora Trancas."
          description="Avisá lo que hay que arreglar, seguí tu pedido y opiná en las encuestas."
        />
        <RevealOnScroll>
          <div className="nt nt-home cv-home" data-poll={Boolean(poll) || undefined}>
            <article className="cv-card cv-ask" onPointerEnter={preloadReportWizard} onFocus={preloadReportWizard}>
              <div>
                <h3>¿Viste algo que hay que arreglar?</h3>
                <p>Elegí qué pasa, marcá el lugar en el mapa y envialo. Sin registrarte.</p>
                <ReportTypes civic={civic} max={MAX_TYPES} onChoose={dialog.open} />
                <button type="button" className="nt-btn nt-btn--ink" onClick={() => dialog.open()}>
                  Hacer un reporte
                </button>
              </div>
              <PhoneMockup />
            </article>
            {poll ? <PollCard key={poll.id} poll={poll} /> : null}
            <article className="nt-c cv-card cv-follow">
              <h3>Seguí tu reporte</h3>
              <p>Escribí el número que te dimos al enviarlo.</p>
              <ReportTracker onSearch={track} />
            </article>
          </div>
        </RevealOnScroll>
      </Container>
      <LazyReportWizard dialog={dialog} civic={civic} onTrack={track} />
    </section>
  )
}
