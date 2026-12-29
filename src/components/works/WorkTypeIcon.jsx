import {
  IconBuilding,
  IconCone,
  IconCourt,
  IconDrop,
  IconLamp,
  IconTree,
} from '../city/cityIcons.jsx'

export function WorkTypeIcon({ type, className = 'h-12 w-12' }) {
  if (type === 'iluminacion') return <IconLamp className={className} />
  if (type === 'deporte') return <IconCourt className={className} />
  if (type === 'agua_cloacas') return <IconDrop className={className} />
  if (type === 'espacio_verde') return <IconTree className={className} />
  if (type === 'edificio') return <IconBuilding className={className} />
  return <IconCone className={className} />
}
