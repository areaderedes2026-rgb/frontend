import { useEffect, useId, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { downloadEventIcs, googleCalendarUrl } from '../../utils/eventIcs.js'
import { googleDates } from '../../utils/eventTime.js'

export function AddToCalendarMenu({ event, url, className = '', label = '+ Agendar' }) {
  const [open, setOpen] = useState(false)
  const titleId = useId()
  const panelRef = useRef(null)
  const isMobile = typeof window !== 'undefined' && window.matchMedia('(max-width: 767px)').matches

  useEffect(() => {
    if (!open) return undefined
    function onKey(e) {
      if (e.key === 'Escape') setOpen(false)
    }
    document.addEventListener('keydown', onKey)
    const prev = document.body.style.overflow
    if (isMobile) document.body.style.overflow = 'hidden'
    panelRef.current?.querySelector('button')?.focus()
    return () => {
      document.removeEventListener('keydown', onKey)
      document.body.style.overflow = prev
    }
  }, [open, isMobile])

  const dates = googleDates(event)
  const gcal = googleCalendarUrl(event, { dates, url })

  async function copyLink() {
    await navigator.clipboard.writeText(url)
    setOpen(false)
  }

  const items = (
    <>
      <a
        href={gcal}
        target="_blank"
        rel="noreferrer"
        className="flex min-h-11 items-center rounded-xl px-3 text-sm font-semibold text-city-ink hover:bg-[#F6F6F3]"
        onClick={() => setOpen(false)}
      >
        Google Calendar
      </a>
      <button
        type="button"
        className="flex min-h-11 w-full items-center rounded-xl px-3 text-left text-sm font-semibold text-city-ink hover:bg-[#F6F6F3]"
        onClick={() => {
          downloadEventIcs(event, url)
          setOpen(false)
        }}
      >
        Apple / Outlook (.ics)
      </button>
      <button
        type="button"
        className="flex min-h-11 w-full items-center rounded-xl px-3 text-left text-sm font-semibold text-city-ink hover:bg-[#F6F6F3]"
        onClick={() => void copyLink()}
      >
        Copiar link
      </button>
    </>
  )

  return (
    <div className={`relative ${className}`}>
      <button
        type="button"
        className="inline-flex h-11 min-h-11 items-center justify-center rounded-full bg-city-ink px-4 text-sm font-semibold text-white"
        aria-haspopup="dialog"
        aria-expanded={open}
        onClick={() => setOpen((v) => !v)}
      >
        {label}
      </button>
      {open && !isMobile ? (
        <div
          ref={panelRef}
          role="dialog"
          aria-labelledby={titleId}
          className="absolute bottom-full left-0 z-40 mb-2 w-56 overflow-hidden rounded-2xl bg-white p-1.5 shadow-city-card motion-safe:animate-[city-search-in_180ms_var(--ease-city)]"
        >
          <p id={titleId} className="sr-only">
            Agendar evento
          </p>
          {items}
        </div>
      ) : null}
      {open && isMobile
        ? createPortal(
            <div className="fixed inset-0 z-[80]">
              <button type="button" className="absolute inset-0 bg-city-ink/40" aria-label="Cerrar" onClick={() => setOpen(false)} />
              <div
                ref={panelRef}
                role="dialog"
                aria-labelledby={titleId}
                className="absolute inset-x-0 bottom-0 rounded-t-3xl bg-white p-4 pb-8 shadow-city-card motion-safe:animate-[city-search-in_220ms_var(--ease-city)]"
              >
                <p id={titleId} className="mb-2 text-sm font-bold text-city-ink">
                  Agendar
                </p>
                {items}
              </div>
            </div>,
            document.body,
          )
        : null}
    </div>
  )
}
