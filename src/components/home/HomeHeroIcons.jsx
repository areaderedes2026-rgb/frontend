export function HomeHeroIcon({ name, className = 'h-8 w-8' }) {
  const common = {
    viewBox: '0 0 24 24',
    className,
    fill: 'none',
    'aria-hidden': true,
  }

  if (name === 'gastronomy') {
    return (
      <svg {...common}>
        <path
          d="M8 3v8M6 3v5.5c0 1.4.9 2.5 2 2.5s2-1.1 2-2.5V3M16 3c1.8 2.2 2.2 4.4 1.4 7.2-.4 1.3-1.6 2.2-3 2.3H14V3h2ZM8 13.5V21M14 13.5V21"
          stroke="currentColor"
          strokeWidth="1.6"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    )
  }

  if (name === 'lodging') {
    return (
      <svg {...common}>
        <path
          d="M3.5 18.5V9.8c0-.6.3-1.2.9-1.5L12 4.5l7.6 3.8c.6.3.9.9.9 1.5v8.7M3.5 18.5h17M7 18.5v-5h4.5v5"
          stroke="currentColor"
          strokeWidth="1.6"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    )
  }

  if (name === 'church') {
    return (
      <svg {...common}>
        <path
          d="M12 3v4M10.5 5h3M8 10.5 12 7.5l4 3V20H8v-9.5ZM5 20h14M10.5 20v-4h3v4"
          stroke="currentColor"
          strokeWidth="1.6"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    )
  }

  if (name === 'map') {
    return (
      <svg {...common}>
        <path
          d="M12 20s6-5.2 6-10a6 6 0 1 0-12 0c0 4.8 6 10 6 10Z"
          stroke="currentColor"
          strokeWidth="1.6"
          strokeLinejoin="round"
        />
        <circle cx="12" cy="10" r="1.7" stroke="currentColor" strokeWidth="1.6" />
      </svg>
    )
  }

  if (name === 'news') {
    return (
      <svg {...common}>
        <path
          d="M6.5 5.5h8A2 2 0 0 1 16.5 7.5v11H8a1.5 1.5 0 0 1-1.5-1.5V5.5Z"
          stroke="currentColor"
          strokeWidth="1.6"
          strokeLinejoin="round"
        />
        <path d="M16.5 8.5H19a1.5 1.5 0 0 1 1.5 1.5v8A2 2 0 0 1 18.5 20H16.5" stroke="currentColor" strokeWidth="1.6" />
        <path d="M9 9.5h4M9 13h4M9 16.5h2.5" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
      </svg>
    )
  }

  return (
    <svg {...common}>
      <path
        d="M4.5 17.5 9 10.5l3 3.5 2.4-3.2L19.5 17.5"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M5 19.5h14A1.5 1.5 0 0 0 20.5 18V6A1.5 1.5 0 0 0 19 4.5H5A1.5 1.5 0 0 0 3.5 6v12A1.5 1.5 0 0 0 5 19.5Z"
        stroke="currentColor"
        strokeWidth="1.6"
      />
    </svg>
  )
}
