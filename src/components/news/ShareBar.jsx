function Icon({ children }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden className="h-4 w-4">
      {children}
    </svg>
  )
}

export function ShareButtons({ onShare, copied, nativeAvailable, className = '' }) {
  const btn =
    'inline-flex h-11 w-11 items-center justify-center rounded-full bg-white text-city-ink ring-1 ring-city-border transition hover:bg-[#EEF0EA]'
  return (
    <div className={`flex flex-wrap items-center gap-2 ${className}`} aria-label="Compartir">
      <button type="button" className={btn} aria-label="WhatsApp" onClick={() => onShare('whatsapp')}>
        <Icon>
          <path d="M20 11.8a8 8 0 1 0-14.4 4.7L4.5 20l3.6-1.1a8 8 0 0 0 3.9 1 8 8 0 0 0 8-8.1Z" fill="currentColor" />
        </Icon>
      </button>
      <button type="button" className={btn} aria-label="Facebook" onClick={() => onShare('facebook')}>
        <Icon>
          <path d="M14.8 8.1h2.1V4.7h-2.4c-3.3 0-4.8 1.9-4.8 4.9v2H7.5v3.3h2.2v4.4h3.6v-4.4h2.6l.4-3.3h-3V10c0-1.1.3-1.9 1.5-1.9Z" fill="currentColor" />
        </Icon>
      </button>
      <button type="button" className={btn} aria-label="X" onClick={() => onShare('twitter')}>
        <Icon>
          <path d="M5 5h4.2l3.2 4.4L16.8 5H19l-5.2 6.4L19.2 19h-4.2l-3.5-4.8L7.2 19H5l5.6-6.8L5 5Z" fill="currentColor" />
        </Icon>
      </button>
      <button type="button" className={btn} aria-label={copied ? 'Enlace copiado' : 'Copiar enlace'} onClick={() => onShare('copy_link')}>
        <Icon>
          <path d="M9 12a4 4 0 0 1 0-5.6l2-2A4 4 0 1 1 16.6 10l-1 1M15 12a4 4 0 0 1 0 5.6l-2 2A4 4 0 1 1 7.4 14l1-1" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
        </Icon>
      </button>
      {nativeAvailable ? (
        <button type="button" className={btn} aria-label="Compartir" onClick={() => onShare('native')}>
          <Icon>
            <path d="M7 12a3 3 0 1 0-2.6-4.5l8.3 4.1A3 3 0 0 0 18 9a3 3 0 1 0-2.6 4.5l-8.3 4.1A3 3 0 1 0 7 12Z" stroke="currentColor" strokeWidth="1.8" />
          </Icon>
        </button>
      ) : null}
    </div>
  )
}

export function ShareBar(props) {
  return <ShareButtons {...props} className={`my-6 ${props.className || ''}`} />
}

export function ShareRail(props) {
  return (
    <div className="hidden lg:sticky lg:top-28 lg:block">
      <ShareButtons {...props} className="flex-col" />
    </div>
  )
}
