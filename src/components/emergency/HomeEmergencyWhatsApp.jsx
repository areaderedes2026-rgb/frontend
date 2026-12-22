import { useCallback, useMemo, useState } from 'react'
import { Container } from '../ui/Container.jsx'
import { RevealOnScroll } from '../home/RevealOnScroll.jsx'
import { Toast } from '../ui/Toast.jsx'
import { EmergencyCard } from './EmergencyCard.jsx'
import { WhatsAppCTA } from './WhatsAppCTA.jsx'
import {
  DEFAULT_HOME_EMERGENCY_CONTENT,
  getActiveEmergencyNumbers,
  hasWhatsAppAlerts,
  hasWhatsAppChannel,
  mergeHomeEmergencyContent,
} from '../../data/homeEmergencyContent.js'
import { buildWhatsAppUrl } from '../../utils/whatsapp.js'
import { useNeighborhood } from '../../context/NeighborhoodContext.jsx'

export function HomeEmergencyWhatsApp({ content, loading = false }) {
  const merged = useMemo(
    () => mergeHomeEmergencyContent(DEFAULT_HOME_EMERGENCY_CONTENT, content || {}),
    [content],
  )
  const numbers = useMemo(() => getActiveEmergencyNumbers(merged), [merged])
  const showWhatsapp = hasWhatsAppChannel(merged)
  const showAlerts = hasWhatsAppAlerts(merged)
  const [toast, setToast] = useState('')
  const neighborhood = useNeighborhood()
  const barrioName = neighborhood?.selected?.name || 'mi barrio'

  const wa = merged.whatsapp || {}
  const primaryHref = buildWhatsAppUrl(wa.phone, wa.message)
  const alertsHref = useMemo(() => {
    if (!showAlerts) return ''
    if (wa.alertsUrl) return wa.alertsUrl
    const msg = String(wa.alertsMessage || '').replace('{barrio}', barrioName)
    return buildWhatsAppUrl(wa.phone, msg)
  }, [showAlerts, wa.alertsUrl, wa.alertsMessage, wa.phone, barrioName])

  const onDesktopCopy = useCallback(async (display) => {
    const text = String(display || '').replace(/[^\d+]/g, '') || String(display || '')
    try {
      await navigator.clipboard.writeText(text)
    } catch {
      /* ignore */
    }
    setToast('Número copiado')
  }, [])

  if (loading) {
    return (
      <section id="emergencias" className="city-section" aria-busy="true">
        <Container>
          <div className="grid gap-[18px] min-[1200px]:grid-cols-[1fr_1.05fr]">
            <div className="city-media-skeleton h-[360px] rounded-[28px]" />
            <div className="city-media-skeleton h-[360px] rounded-[28px]" />
          </div>
        </Container>
      </section>
    )
  }

  if (!numbers.length && !showWhatsapp) return null

  return (
    <section id="emergencias" className="city-section" aria-label="Emergencias y canal oficial de WhatsApp">
      {toast ? <Toast variant="success" message={toast} onDismiss={() => setToast('')} /> : null}
      <span className="sr-only" aria-live="polite">
        {toast}
      </span>
      <Container>
        <div
          className={`home-pair grid gap-[18px] ${
            showWhatsapp ? 'min-[1200px]:grid-cols-[minmax(0,1fr)_minmax(0,1.05fr)]' : 'min-[1200px]:grid-cols-1'
          }`}
        >
          <RevealOnScroll>
            <EmergencyCard title={merged.title} eyebrow={merged.eyebrow} numbers={numbers} onDesktopCopy={onDesktopCopy} />
          </RevealOnScroll>
          {showWhatsapp ? (
            <RevealOnScroll delayMs={90}>
              <WhatsAppCTA
                eyebrow={wa.eyebrow}
                title={wa.title}
                body={wa.body}
                primaryHref={primaryHref}
                primaryLabel={wa.primaryLabel}
                alertsHref={alertsHref}
                alertsLabel={wa.alertsLabel}
                mockupNeighbor={wa.mockupNeighbor}
                mockupReply={wa.mockupReply}
              />
            </RevealOnScroll>
          ) : null}
        </div>
      </Container>
    </section>
  )
}
