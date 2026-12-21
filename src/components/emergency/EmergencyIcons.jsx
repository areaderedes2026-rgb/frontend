export function EmergencyGlyph({ kind, className = 'h-5 w-5' }) {
  const common = { viewBox: '0 0 24 24', className, fill: 'none', 'aria-hidden': true }

  if (kind === 'police') {
    return (
      <svg {...common}>
        <path
          d="M12 3.5 19.5 7v4.2c0 4.4-3.1 7.7-7.5 9.1-4.4-1.4-7.5-4.7-7.5-9.1V7L12 3.5Z"
          stroke="currentColor"
          strokeWidth="1.6"
          strokeLinejoin="round"
        />
        <path d="M12 8.2v4.4M10 10.4h4" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
      </svg>
    )
  }
  if (kind === 'fire') {
    return (
      <svg {...common}>
        <path
          d="M12 20c3.3 0 5.6-2.3 5.6-5.6 0-3.6-2.6-5.6-4.4-7.8-.4-.5-1.2-.2-1.2.5 0 1.5-.7 2.5-1.6 3.3C9.8 7.8 8.4 6 7.2 4.6c-.4-.4-1 .1-.9.6 1.1 4.2-1.4 6.3-1.4 8.6C4.9 17.7 8.2 20 12 20Z"
          stroke="currentColor"
          strokeWidth="1.6"
          strokeLinejoin="round"
        />
      </svg>
    )
  }
  if (kind === 'medical') {
    return (
      <svg {...common}>
        <path
          d="M9 4.5h6v4h4v7h-4v4H9v-4H5v-7h4V4.5Z"
          stroke="currentColor"
          strokeWidth="1.6"
          strokeLinejoin="round"
        />
      </svg>
    )
  }
  if (kind === 'civil') {
    return (
      <svg {...common}>
        <path d="M12 4.5 20.5 19H3.5L12 4.5Z" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" />
        <path d="M12 10v4.5M12 16.8v.3" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
      </svg>
    )
  }
  return (
    <svg {...common}>
      <path
        d="M6.6 4.8c.6-.6 1.6-.6 2.1 0l1.4 1.4c.5.5.6 1.4.1 2L9 9.6c.8 1.7 2.2 3.2 4 4.2l1.4-1.2c.6-.5 1.5-.4 2 .1l1.4 1.4c.6.6.6 1.5 0 2.1l-.9.9c-.8.8-2 1.1-3.1.6-2.8-1.2-5.3-3.4-7.1-6.4-1.1-1.8-.7-4 .7-5.4l.9-.9Z"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinejoin="round"
      />
    </svg>
  )
}

export function PhoneGlyph({ className = 'h-5 w-5' }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="none" aria-hidden>
      <path
        d="M7.2 3.8h3.1l1 3.2-1.9 1.2a12.4 12.4 0 006.4 6.4l1.2-1.9 3.2 1v3.1c0 .9-.7 1.7-1.6 1.8-7.2.8-13.2-5.2-12.4-12.4.1-.9.9-1.6 1.8-1.6Z"
        fill="currentColor"
      />
    </svg>
  )
}
