import { PhoneGlyph } from './EmergencyIcons.jsx'
import { formatPhoneDisplay, toTelHref } from '../../utils/telHref.js'

export function CallButton({ label, phone, onDesktopCopy, className = '' }) {
  const href = toTelHref(phone)
  const display = formatPhoneDisplay(phone)
  const aria = `Llamar a ${label} de Trancas, ${display}`

  if (!href) return null

  return (
    <a
      href={href}
      className={`emergency-call-btn relative inline-flex h-11 w-11 min-h-11 min-w-11 shrink-0 items-center justify-center rounded-full bg-[#E04646] text-white ${className}`}
      aria-label={aria}
      onClick={(e) => {
        if (typeof window === 'undefined') return
        if (!window.matchMedia('(min-width: 1200px)').matches) return
        e.preventDefault()
        onDesktopCopy?.(display, href)
      }}
    >
      <span className="emergency-call-ring pointer-events-none absolute inset-0 rounded-full" aria-hidden />
      <PhoneGlyph className="relative h-[18px] w-[18px]" />
    </a>
  )
}
