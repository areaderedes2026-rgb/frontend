import { useState } from 'react'
import { getApiBase } from '../../utils/apiConfig.js'
import { NewsIcon } from '../news/NewsIcon.jsx'
import { CopyLinkOption } from './CopyLinkOption.jsx'
import { EventDialog } from './EventDialog.jsx'
import './events.css'

/** Suscripción a toda la agenda: los eventos nuevos aparecen solos en el calendario de la persona. */
export function CalendarSync({ className, children }) {
  const [open, setOpen] = useState(false)
  const feed = `${getApiBase()}/api/events/calendar.ics`
  const webcal = feed.replace(/^https?:/, 'webcal:')

  return (
    <>
      <button type="button" className={className} aria-haspopup="dialog" onClick={() => setOpen(true)}>
        {children}
      </button>
      <EventDialog open={open} onClose={() => setOpen(false)} title="La agenda en tu calendario">
        <p className="ev-dlg__what">Te suscribís una sola vez y los eventos nuevos aparecen solos.</p>
        <div className="ev-options">
          <a
            className="ev-option"
            href={`https://calendar.google.com/calendar/render?cid=${encodeURIComponent(webcal)}`}
            target="_blank"
            rel="noreferrer"
          >
            <NewsIcon name="calendar" />
            <span>
              <b>Google Calendar</b>
              <small>Se abre en una pestaña nueva</small>
            </span>
          </a>
          <a className="ev-option" href={webcal}>
            <NewsIcon name="calendar" />
            <span>
              <b>iPhone, Mac u Outlook</b>
              <small>Abre la aplicación de calendario</small>
            </span>
          </a>
          <CopyLinkOption url={feed} label="Copiar la dirección" detail="Para agregarla a mano en otro calendario" />
        </div>
      </EventDialog>
    </>
  )
}
