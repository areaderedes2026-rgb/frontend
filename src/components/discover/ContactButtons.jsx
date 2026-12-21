import { buildWhatsAppUrl } from '../../utils/whatsapp.js'

function igUrl(value) {
  const raw = String(value || '').trim()
  if (!raw) return ''
  if (raw.startsWith('http')) return raw
  return `https://instagram.com/${raw.replace(/^@/, '')}`
}

export function ContactButtons({ phone, whatsapp, instagram, mapHref, className = '' }) {
  const wa = whatsapp || phone ? buildWhatsAppUrl(whatsapp || phone) : ''
  const tel = String(phone || '').replace(/\s/g, '')
  return (
    <div className={`flex flex-wrap gap-2 ${className}`}>
      {wa ? (
        <a href={wa} target="_blank" rel="noreferrer" className="inline-flex min-h-11 items-center rounded-full bg-emerald-50 px-4 text-sm font-semibold text-emerald-900">
          WhatsApp
        </a>
      ) : null}
      {tel ? (
        <a href={`tel:${tel}`} className="inline-flex min-h-11 items-center rounded-full border border-city-border px-4 text-sm font-semibold">
          Llamar
        </a>
      ) : null}
      {instagram ? (
        <a href={igUrl(instagram)} target="_blank" rel="noreferrer" className="inline-flex min-h-11 items-center rounded-full border border-city-border px-4 text-sm font-semibold">
          Instagram
        </a>
      ) : null}
      {mapHref ? (
        <a href={mapHref} className="inline-flex min-h-11 items-center rounded-full bg-city-ink px-4 text-sm font-semibold text-white">
          Ver en el mapa
        </a>
      ) : null}
    </div>
  )
}
