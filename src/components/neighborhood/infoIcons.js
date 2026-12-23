import { Bus, Droplets, GraduationCap, HeartPulse, Info, Lightbulb, Phone, Users } from 'lucide-react'

/** Íconos que se pueden elegir para la información útil de cada barrio. */
export const INFO_ICONS = [
  { value: 'info', label: 'General', Icon: Info },
  { value: 'telefono', label: 'Teléfono', Icon: Phone },
  { value: 'transporte', label: 'Transporte', Icon: Bus },
  { value: 'agua', label: 'Agua', Icon: Droplets },
  { value: 'luz', label: 'Luz', Icon: Lightbulb },
  { value: 'salud', label: 'Salud', Icon: HeartPulse },
  { value: 'educacion', label: 'Educación', Icon: GraduationCap },
  { value: 'vecinos', label: 'Vecinos', Icon: Users },
]

export const infoIcon = (value) => INFO_ICONS.find((item) => item.value === value) || INFO_ICONS[0]
