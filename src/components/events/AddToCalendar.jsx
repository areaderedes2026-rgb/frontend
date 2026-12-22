import { useState } from 'react'
import { eventAbsoluteUrl } from '../../utils/eventDirections.js'
import { downloadEventIcs, googleCalendarUrl } from '../../utils/eventIcs.js'
import { whenLabel } from '../../utils/eventTime.js'
import { NewsIcon } from '../news/NewsIcon.jsx'
import { CopyLinkOption } from './CopyLinkOption.jsx'
import { EventDialog } from './EventDialog.jsx'

export function AddToCalendar({ event, className = '' }) {
  const [open, setOpen] = useState(false)
  const close = () => setOpen(false)
  const url = eventAbsoluteUrl(event)

  return (
    <>
      <button
        type="button"
        className={`nt-btn nt-btn--ink ${className}`}
        aria-haspopup="dialog"
        aria-label={`Agendar ${event.title}`}
        onClick={() => setOpen(true)}
      >
        <NewsIcon name="calendar" size={18} /> Agendar
      </button>
      <EventDialog open={open} onClose={close} title="Agendar este evento">
        <p className="ev-dlg__what">
          <b>{event.title}</b>
          {whenLabel(event)}
        </p>
        <div className="ev-options">
          <a className="ev-option" href={googleCalendarUrl(event, url)} target="_blank" rel="noreferrer" onClick={close}>
            <NewsIcon name="calendar" />
            <span>
              <b>Google Calendar</b>
              <small>Se abre en una pestaña nueva</small>
            </span>
          </a>
          <button
            type="button"
            className="ev-option"
            onClick={() => {
              downloadEventIcs(event, url)
              close()
            }}
          >
            <NewsIcon name="calendar" />
            <span>
              <b>iPhone, Mac u Outlook</b>
              <small>Descarga el evento para tu calendario</small>
            </span>
          </button>
          <CopyLinkOption url={url} label="Copiar el enlace" detail="Para guardarlo o mandarlo" />
        </div>
      </EventDialog>
    </>
  )
}
