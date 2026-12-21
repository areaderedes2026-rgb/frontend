import { StatusBadge } from './StatusBadge.jsx'

const ICON_TONES = {
  blue: 'bg-city-blue-soft text-city-blue',
  sun: 'bg-city-sun-soft text-[#c48a16]',
  alert: 'bg-city-alert-soft text-city-alert',
  ok: 'bg-city-ok-soft text-city-ok',
}

export function InfoCard({
  icon,
  tone = 'blue',
  badge,
  badgeTone = 'muted',
  title,
  detail,
  footer = null,
  className = '',
}) {
  return (
    <article
      className={`city-card-lift flex h-full min-h-0 min-w-0 flex-col rounded-[22px] bg-city-card p-4 shadow-city-card min-[768px]:rounded-[28px] min-[768px]:p-6 ${className}`}
    >
      <div className="flex items-start justify-between gap-2">
        <span
          className={`inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-[14px] min-[768px]:h-12 min-[768px]:w-12 min-[768px]:rounded-2xl ${ICON_TONES[tone]}`}
          aria-hidden
        >
          {icon}
        </span>
        <StatusBadge tone={badgeTone}>{badge}</StatusBadge>
      </div>
      <h3 className="mt-auto pt-4 text-base font-bold leading-snug tracking-[-0.025em] text-city-ink min-[768px]:text-[22px]">
        {title}
      </h3>
      {detail ? <p className="mt-1 text-[12.5px] leading-snug text-city-muted min-[768px]:text-[13.5px]">{detail}</p> : null}
      {footer}
    </article>
  )
}
