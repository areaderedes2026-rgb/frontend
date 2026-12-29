export const REPORT_STATUSES = [
  { id: 'received', label: 'Recibido' },
  { id: 'review', label: 'En revisión' },
  { id: 'assigned', label: 'Asignado' },
  { id: 'in_progress', label: 'En proceso' },
  { id: 'resolved', label: 'Resuelto' },
  { id: 'dismissed', label: 'No corresponde' },
]

export const reportStatusLabel = (status) => REPORT_STATUSES.find((item) => item.id === status)?.label || 'Recibido'

export const REPORT_ICONS = [
  { value: 'cone', label: 'Calle' },
  { value: 'light', label: 'Luz' },
  { value: 'trash', label: 'Residuos' },
  { value: 'tree', label: 'Árbol' },
  { value: 'drop', label: 'Agua' },
  { value: 'sign', label: 'Señal' },
  { value: 'paw', label: 'Animales' },
  { value: 'dot', label: 'Otro' },
]
