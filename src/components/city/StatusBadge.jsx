import { workStatusMeta } from '../../data/worksCatalog.js'

const TONES = {
  ok: 'bg-city-ok-soft text-city-ok',
  sun: 'bg-city-sun-soft text-[#b07a12]',
  alert: 'bg-city-alert-soft text-city-alert',
  blue: 'bg-city-blue-soft text-city-blue',
  muted: 'bg-[#EEF0EA] text-city-muted',
}

export function StatusBadge({ children, tone = 'muted', status, className = '' }) {
  if (status) {
    const meta = workStatusMeta(status)
    return (
      <span
        className={`inline-flex min-h-7 items-center rounded-full px-2.5 text-[11px] font-semibold uppercase tracking-[0.04em] ${meta.badge} ${className}`}
      >
        {children || meta.label}
      </span>
    )
  }
  if (!children) return null
  return (
    <span
      className={`inline-flex min-h-7 items-center rounded-full px-2.5 text-[11px] font-semibold ${TONES[tone] || TONES.muted} ${className}`}
    >
      {children}
    </span>
  )
}
