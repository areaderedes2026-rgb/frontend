import { normalizeEvent } from '../../../services/eventsService.js'
import { eventToPayload } from '../../../utils/eventEditorState.js'
import { EventCard } from '../../events/EventCard.jsx'
import '../../news/noticias.css'

/** Cómo queda la tarjeta en el sitio, mientras se escribe. */
export function EventCardPreview({ form }) {
  const event = normalizeEvent({ ...eventToPayload(form), id: 'previa', title: form.title || 'Título del evento' })
  return (
    <div className="nt ev-preview" inert>
      <EventCard event={event} />
    </div>
  )
}
