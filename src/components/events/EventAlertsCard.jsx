import { MUNICIPAL_WHATSAPP } from '../../utils/constants.js'
import { buildWhatsAppUrl } from '../../utils/whatsapp.js'

const MESSAGE =
  'Hola, quiero recibir avisos de la agenda de eventos de la Municipalidad de Trancas.'

export function eventAlertsHref() {
  return buildWhatsAppUrl(MUNICIPAL_WHATSAPP.phone, MESSAGE)
}

export function EventAlertsCard({ variant = 'desktop' }) {
  const href = eventAlertsHref()
  if (!href) return null

  if (variant === 'row') {
    return (
      <div className="flex items-center gap-3 rounded-[22px] border border-dashed border-city-border bg-white px-4 py-3">
        <span className="flex h-11 w-11 items-center justify-center rounded-full bg-city-blue-soft text-city-blue" aria-hidden>
          🔔
        </span>
        <div className="min-w-0 flex-1">
          <p className="text-sm font-bold text-city-ink">Activá avisos de eventos</p>
          <p className="text-xs text-city-muted">Te avisamos por WhatsApp.</p>
        </div>
        <a
          href={href}
          target="_blank"
          rel="noreferrer"
          className="inline-flex h-11 min-h-11 items-center rounded-full bg-city-blue px-4 text-sm font-semibold text-white"
        >
          Activar
        </a>
      </div>
    )
  }

  return (
    <div className="flex h-full min-h-[280px] flex-col items-center justify-center rounded-[24px] border border-dashed border-city-border bg-white px-5 py-8 text-center">
      <span className="flex h-12 w-12 items-center justify-center rounded-full bg-city-blue-soft text-xl text-city-blue" aria-hidden>
        🔔
      </span>
      <p className="mt-4 text-lg font-bold text-city-ink">Activá avisos</p>
      <p className="mt-1 text-sm text-city-muted">Te avisamos de los próximos eventos por WhatsApp.</p>
      <a
        href={href}
        target="_blank"
        rel="noreferrer"
        className="mt-5 inline-flex h-11 min-h-11 items-center rounded-full bg-city-blue px-5 text-sm font-semibold text-white"
      >
        Activar
      </a>
    </div>
  )
}
