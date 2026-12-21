const svg = {
  fill: 'none',
  viewBox: '0 0 24 24',
  stroke: 'currentColor',
  strokeWidth: 1.7,
  strokeLinecap: 'round',
  strokeLinejoin: 'round',
}

export function IconSearch({ className = 'h-5 w-5' }) {
  return (
    <svg {...svg} className={className} aria-hidden>
      <circle cx="11" cy="11" r="7" />
      <path d="m20 20-3.5-3.5" />
    </svg>
  )
}

export function IconMenu({ className = 'h-5 w-5' }) {
  return (
    <svg {...svg} className={className} aria-hidden>
      <path d="M4 7h16M4 12h16M4 17h16" />
    </svg>
  )
}

export function IconClose({ className = 'h-5 w-5' }) {
  return (
    <svg {...svg} className={className} aria-hidden>
      <path d="M6 6l12 12M18 6 6 18" />
    </svg>
  )
}

export function IconChevron({ className = 'h-4 w-4', down = false }) {
  return (
    <svg {...svg} className={className} aria-hidden>
      <path d={down ? 'M6 9l6 6 6-6' : 'M9 6l6 6-6 6'} />
    </svg>
  )
}

export function IconSun({ className = 'h-4 w-4' }) {
  return (
    <svg {...svg} className={className} aria-hidden>
      <circle cx="12" cy="12" r="4" />
      <path d="M12 3v1.5M12 19.5V21M4.9 4.9l1.1 1.1M18 18l1.1 1.1M3 12h1.5M19.5 12H21M4.9 19.1 6 18M18 6l1.1-1.1" />
    </svg>
  )
}

export function IconMoon({ className = 'h-4 w-4' }) {
  return (
    <svg {...svg} className={className} aria-hidden>
      <path d="M17 14.5A7 7 0 1 1 9.5 7 5.5 5.5 0 0 0 17 14.5Z" />
    </svg>
  )
}

export function IconSparkle({ className = 'h-5 w-5' }) {
  return (
    <svg {...svg} className={className} aria-hidden>
      <path d="M12 3.5 13.6 9 19 10.5 13.6 12 12 17.5 10.4 12 5 10.5 10.4 9 12 3.5Z" />
    </svg>
  )
}

export function IconMic({ className = 'h-5 w-5' }) {
  return (
    <svg {...svg} className={className} aria-hidden>
      <rect x="9" y="3.5" width="6" height="10" rx="3" />
      <path d="M6.5 11.5a5.5 5.5 0 0 0 11 0M12 17v3.5" />
    </svg>
  )
}

export function IconSend({ className = 'h-5 w-5' }) {
  return (
    <svg {...svg} className={className} aria-hidden>
      <path d="M5 12h14M13 6l6 6-6 6" />
    </svg>
  )
}

export function IconUser({ className = 'h-5 w-5' }) {
  return (
    <svg {...svg} className={className} aria-hidden>
      <circle cx="12" cy="8" r="3.2" />
      <path d="M5.5 19.2a6.5 6.5 0 0 1 13 0" />
    </svg>
  )
}

export function IconAccessibility({ className = 'h-5 w-5' }) {
  return (
    <svg {...svg} className={className} aria-hidden>
      <circle cx="12" cy="5" r="1.6" />
      <path d="M6 9.5h12M12 9.5v5l-3.5 6M12 14.5l3.5 6" />
    </svg>
  )
}

export function IconStar({ className = 'h-4 w-4' }) {
  return (
    <svg {...svg} className={className} aria-hidden>
      <path d="M12 3.8 14.2 9l5.6.5-4.3 3.7 1.3 5.5L12 16.2 7.2 18.7l1.3-5.5L4.2 9.5 9.8 9 12 3.8Z" />
    </svg>
  )
}

export function IconPlusCircle({ className = 'h-4 w-4' }) {
  return (
    <svg {...svg} className={className} aria-hidden>
      <circle cx="12" cy="12" r="8" />
      <path d="M12 8.5v7M8.5 12h7" />
    </svg>
  )
}

export function IconTruck({ className = 'h-4 w-4' }) {
  return (
    <svg {...svg} className={className} aria-hidden>
      <path d="M3.5 16.5V7.5h10v9M13.5 10.5h4.2l2.8 3.5v2.5H13.5" />
      <circle cx="7" cy="16.5" r="1.7" />
      <circle cx="17" cy="16.5" r="1.7" />
    </svg>
  )
}

export function IconHome({ className = 'h-5 w-5' }) {
  return (
    <svg {...svg} className={className} aria-hidden>
      <path d="M4.5 11 12 4.5 19.5 11v8a1 1 0 0 1-1 1h-4.2v-5h-4.6v5H5.5a1 1 0 0 1-1-1v-8Z" />
    </svg>
  )
}

export function IconFiles({ className = 'h-5 w-5' }) {
  return (
    <svg {...svg} className={className} aria-hidden>
      <path d="M7 7.5h8.5A1.5 1.5 0 0 1 17 9v10.5H8.5A1.5 1.5 0 0 1 7 18V7.5Z" />
      <path d="M7 16.5H5.5A1.5 1.5 0 0 1 4 15V4.5A1.5 1.5 0 0 1 5.5 3H14" />
    </svg>
  )
}

export function IconMapPin({ className = 'h-5 w-5' }) {
  return (
    <svg {...svg} className={className} aria-hidden>
      <path d="M12 21s6.5-5.4 6.5-10.2A6.5 6.5 0 0 0 5.5 10.8C5.5 15.6 12 21 12 21Z" />
      <circle cx="12" cy="10.5" r="2.2" />
    </svg>
  )
}

export function IconCalendar({ className = 'h-5 w-5' }) {
  return (
    <svg {...svg} className={className} aria-hidden>
      <rect x="4" y="5.5" width="16" height="14" rx="2" />
      <path d="M8 3.5v4M16 3.5v4M4 10h16" />
    </svg>
  )
}

export function IconPlay({ className = 'h-4 w-4' }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="currentColor" aria-hidden>
      <path d="M8.5 6.8v10.4L18 12 8.5 6.8Z" />
    </svg>
  )
}

export function IconPause({ className = 'h-4 w-4' }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="currentColor" aria-hidden>
      <rect x="7" y="6.5" width="3.2" height="11" rx="1" />
      <rect x="13.8" y="6.5" width="3.2" height="11" rx="1" />
    </svg>
  )
}

export function IconCone({ className = 'h-5 w-5' }) {
  return (
    <svg {...svg} className={className} aria-hidden>
      <path d="M12 4 4.5 20h15L12 4Z" />
      <path d="M8.2 14h7.6M7 17.5h10" />
    </svg>
  )
}

export function IconBolt({ className = 'h-5 w-5' }) {
  return (
    <svg {...svg} className={className} aria-hidden>
      <path d="M13 3 5.5 13h6L11 21l7.5-10h-6L13 3Z" />
    </svg>
  )
}

export function IconHeart({ className = 'h-5 w-5' }) {
  return (
    <svg {...svg} className={className} aria-hidden>
      <path d="M12 19.5s-7-4.4-7-9.1A3.9 3.9 0 0 1 12 7.2 3.9 3.9 0 0 1 19 10.4c0 4.7-7 9.1-7 9.1Z" />
    </svg>
  )
}

export function IconPlus({ className = 'h-4 w-4' }) {
  return (
    <svg {...svg} className={className} aria-hidden>
      <path d="M12 5v14M5 12h14" />
    </svg>
  )
}

export function IconLocate({ className = 'h-4 w-4' }) {
  return (
    <svg {...svg} className={className} aria-hidden>
      <circle cx="12" cy="12" r="3.2" />
      <path d="M12 4v2.2M12 17.8V20M4 12h2.2M17.8 12H20" />
    </svg>
  )
}

export function IconLamp({ className = 'h-5 w-5' }) {
  return (
    <svg {...svg} className={className} aria-hidden>
      <path d="M9 21h6M12 17v4M7 10.5a5 5 0 1 1 10 0c0 2.2-1.4 3.4-2.2 5.5H9.2C8.4 13.9 7 12.7 7 10.5Z" />
    </svg>
  )
}

export function IconCourt({ className = 'h-5 w-5' }) {
  return (
    <svg {...svg} className={className} aria-hidden>
      <rect x="4" y="5" width="16" height="14" rx="2" />
      <path d="M12 5v14M4 12h16" />
    </svg>
  )
}

export function IconDrop({ className = 'h-5 w-5' }) {
  return (
    <svg {...svg} className={className} aria-hidden>
      <path d="M12 3.5S6.5 10 6.5 14a5.5 5.5 0 0 0 11 0C17.5 10 12 3.5 12 3.5Z" />
    </svg>
  )
}

export function IconTree({ className = 'h-5 w-5' }) {
  return (
    <svg {...svg} className={className} aria-hidden>
      <path d="M12 21v-6M8 21h8" />
      <path d="M12 4 7 11h3L6.5 16H17.5L14 11h3L12 4Z" />
    </svg>
  )
}

export function IconBuilding({ className = 'h-5 w-5' }) {
  return (
    <svg {...svg} className={className} aria-hidden>
      <path d="M5 20V6.5A1.5 1.5 0 0 1 6.5 5h11A1.5 1.5 0 0 1 19 6.5V20" />
      <path d="M9 20v-4h6v4M8 9h.01M12 9h.01M16 9h.01M8 13h.01M12 13h.01M16 13h.01" />
    </svg>
  )
}

export function IconShare({ className = 'h-4 w-4' }) {
  return (
    <svg {...svg} className={className} aria-hidden>
      <circle cx="18" cy="5.5" r="2.4" />
      <circle cx="6" cy="12" r="2.4" />
      <circle cx="18" cy="18.5" r="2.4" />
      <path d="m8.1 13.1 7.8 4.3M15.9 6.6 8.1 10.9" />
    </svg>
  )
}

export function IconPhone({ className = 'h-4 w-4' }) {
  return (
    <svg {...svg} className={className} aria-hidden>
      <path d="M7 3.5h2.2l.8 3.2-1.4 1.1a12.2 12.2 0 0 0 6.6 6.6l1.1-1.4 3.2.8V18a1.5 1.5 0 0 1-1.5 1.5A14 14 0 0 1 5.5 5 1.5 1.5 0 0 1 7 3.5Z" />
    </svg>
  )
}
