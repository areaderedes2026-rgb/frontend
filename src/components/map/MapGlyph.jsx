import { mapIconPath } from '../../data/mapIcons.js'

export function MapGlyph({ icon, size = 20 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <path d={mapIconPath(icon)} />
    </svg>
  )
}
