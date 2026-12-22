import { eventCategoryMeta } from '../../data/eventCategories.js'

export function EventLabel({ event }) {
  const meta = eventCategoryMeta(event)
  return <span className={`nt-lbl nt-lbl--${meta.tone}`}>{meta.name}</span>
}
