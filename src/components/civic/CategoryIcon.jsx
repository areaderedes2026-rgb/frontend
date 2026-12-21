const ICONS = {
  cone: (
    <path d="M12 3l6 16H6L12 3zm0 6v5" />
  ),
  light: (
    <>
      <path d="M9 18h6M10 21h4" />
      <path d="M8 10a4 4 0 118 0c0 2-1.2 3.2-2 4.2-.5.6-.8 1.3-.8 2.3H10.8c0-1-.3-1.7-.8-2.3C9.2 13.2 8 12 8 10z" />
    </>
  ),
  trash: (
    <>
      <path d="M5 7h14M9 7V5h6v2M8 7l1 12h6l1-12" />
    </>
  ),
  tree: (
    <>
      <path d="M12 21V11" />
      <path d="M12 12c-3.5-1-5-4-5-6.5C7 3.5 9.2 2 12 2s5 1.5 5 3.5C17 8 15.5 11 12 12z" />
    </>
  ),
  drop: <path d="M12 3s6 7 6 11a6 6 0 11-12 0c0-4 6-11 6-11z" />,
  sign: (
    <>
      <path d="M12 21V8" />
      <path d="M6 8h12l-1.5 4H7.5L6 8z" />
    </>
  ),
  paw: (
    <>
      <circle cx="8" cy="8" r="1.6" />
      <circle cx="16" cy="8" r="1.6" />
      <circle cx="6.5" cy="12.5" r="1.5" />
      <circle cx="17.5" cy="12.5" r="1.5" />
      <path d="M9 16.5c1.2 1.6 4.8 1.6 6 0" />
    </>
  ),
  dot: <circle cx="12" cy="12" r="4" />,
}

export function CategoryIcon({ name = 'dot', className = 'h-5 w-5' }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      {ICONS[name] || ICONS.dot}
    </svg>
  )
}
