import { eventDays, monthShort } from '../../utils/eventTime.js'

/** El día en grande, como en un almanaque. La fecha completa va escrita al lado. */
export function EventDateTile({ event }) {
  const { from } = eventDays(event)
  if (!from) return null
  return (
    <span className="ev-tile" aria-hidden="true">
      <b>{Number(from.slice(8))}</b>
      {monthShort(from)}
    </span>
  )
}
