import { eventCategoryMeta } from '../../data/eventCategories.js'

export function EventCategoryGlyph({ icon = 'star', className = 'h-10 w-10' }) {
  const common = {
    className,
    fill: 'none',
    viewBox: '0 0 24 24',
    stroke: 'currentColor',
    strokeWidth: 1.6,
    'aria-hidden': true,
  }
  if (icon === 'music') {
    return (
      <svg {...common}>
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          d="M9 18V6l10-2v12M9 18a3 3 0 1 1-3-3 3 3 0 0 1 3 3Zm10-2a3 3 0 1 1-3-3 3 3 0 0 1 3 3Z"
        />
      </svg>
    )
  }
  if (icon === 'sport') {
    return (
      <svg {...common}>
        <circle cx="12" cy="12" r="9" />
        <path strokeLinecap="round" d="M12 3c2.5 3 2.5 15 0 18M3 12h18" />
      </svg>
    )
  }
  if (icon === 'school') {
    return (
      <svg {...common}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M3 10 12 5l9 5-9 5-9-5Zm3 3.5V18l6 3 6-3v-4.5" />
      </svg>
    )
  }
  if (icon === 'fair') {
    return (
      <svg {...common}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M4 10h16M6 10V20h12V10M9 20v-4h6v4M12 4v3" />
      </svg>
    )
  }
  if (icon === 'home') {
    return (
      <svg {...common}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M4.5 11 12 4.5 19.5 11v8h-5v-5h-5v5h-5v-8Z" />
      </svg>
    )
  }
  if (icon === 'culture') {
    return (
      <svg {...common}>
        <rect x="4" y="7" width="16" height="12" rx="2" />
        <path strokeLinecap="round" d="M8 7V5h8v2M9 12h6" />
      </svg>
    )
  }
  return (
    <svg {...common}>
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M12 3.8 14.2 9l5.6.5-4.3 3.7 1.3 5.5L12 16.2 7.2 18.7l1.3-5.5L4.2 9.5 9.8 9 12 3.8Z"
      />
    </svg>
  )
}

export function EventCategoryBadge({ event, className = '' }) {
  const meta = eventCategoryMeta(event?.categorySlug, event || {})
  return (
    <span
      className={`inline-flex items-center rounded-full px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-white ${className}`}
      style={{ background: meta.color }}
    >
      {meta.name}
    </span>
  )
}
