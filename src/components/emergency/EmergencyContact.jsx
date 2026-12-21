import { inferEmergencyIcon } from '../../data/homeEmergencyContent.js'
import { formatPhoneDisplay, toTelHref } from '../../utils/telHref.js'
import { CallButton } from './CallButton.jsx'
import { EmergencyGlyph } from './EmergencyIcons.jsx'

export function EmergencyContact({ item, delayMs = 0, onDesktopCopy }) {
  const icon = inferEmergencyIcon(item)
  const display = formatPhoneDisplay(item.phone)
  const href = toTelHref(item.phone)

  return (
    <article
      className="emergency-contact-in flex min-h-[72px] items-center gap-3 rounded-[20px] bg-white p-4"
      style={{ animationDelay: `${delayMs}ms` }}
    >
      <span className="flex h-[46px] w-[46px] shrink-0 items-center justify-center rounded-[14px] bg-[#FCE6E6] text-[#E04646]">
        <EmergencyGlyph kind={icon} className="h-[22px] w-[22px]" />
      </span>
      <div className="min-w-0 flex-1 overflow-hidden">
        <p className="text-[11.5px] font-semibold leading-tight text-city-muted">{item.label}</p>
        {href ? (
          <a
            href={href}
            className="mt-0.5 block whitespace-nowrap text-[20px] font-bold leading-none text-city-ink min-[768px]:text-[17px] min-[1440px]:text-[19px]"
            onClick={(e) => {
              if (!window.matchMedia('(min-width: 1200px)').matches) return
              e.preventDefault()
              onDesktopCopy?.(display, href)
            }}
          >
            {display}
          </a>
        ) : (
          <p className="mt-0.5 whitespace-nowrap text-[19px] font-bold leading-none text-city-ink">{display || '—'}</p>
        )}
      </div>
      <CallButton label={item.label} phone={item.phone} onDesktopCopy={onDesktopCopy} />
    </article>
  )
}
