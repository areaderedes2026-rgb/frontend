import { Link } from 'react-router-dom'

function ForkIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden>
      <path d="M8 3v7M6 3v5a2 2 0 004 0V3M10 3v7M8 10v11M16 3c0 4 3 4 3 8v10M16 3v8" strokeLinecap="round" />
    </svg>
  )
}

function BedIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden>
      <path d="M3 18V9h12a6 6 0 016 6v3M3 14h18M7 9V6" strokeLinecap="round" />
    </svg>
  )
}

export function IconTile({ href, title, subtitle, icon = 'fork', tone = 'sun', className = '' }) {
  const box =
    tone === 'sky' ? 'bg-[#E8F3FC] text-city-blue' : 'bg-[#FDF2DC] text-[#9A7426]'
  return (
    <Link
      to={href}
      className={`discover-icon-tile group flex h-full min-h-[180px] flex-col justify-between rounded-[22px] bg-white p-[18px] min-[1200px]:rounded-[28px] min-[1200px]:p-7 ${className}`}
      aria-label={`${title}. ${subtitle || ''}`}
    >
      <span className={`flex h-12 w-12 items-center justify-center rounded-[16px] ${box}`}>
        <span className="discover-icon-bounce">{icon === 'bed' ? <BedIcon /> : <ForkIcon />}</span>
      </span>
      <span>
        <span className="block font-display text-[21px] font-bold text-city-ink min-[1200px]:text-[28px]">{title}</span>
        {subtitle ? <span className="mt-1 block text-[14px] leading-snug text-city-muted">{subtitle}</span> : null}
      </span>
    </Link>
  )
}
