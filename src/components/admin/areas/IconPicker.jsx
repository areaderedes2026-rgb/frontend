import { AREA_ICONS, toneOf } from '../../../data/areaCatalog.js'
import { AreaIcon } from '../../areas/AreaIcon.jsx'

const ALL = Object.keys(AREA_ICONS)

export function IconPicker({ value, keys = ALL, onChange }) {
  return (
    <div className="na-icons na-iconpick" role="group" aria-label="Ícono">
      {keys.map((key) => (
        <button key={key} type="button" data-tone={toneOf(key)} aria-label={AREA_ICONS[key][0]} title={AREA_ICONS[key][0]} aria-pressed={key === value} onClick={() => onChange(key)}>
          <AreaIcon name={key} size={22} />
        </button>
      ))}
    </div>
  )
}
