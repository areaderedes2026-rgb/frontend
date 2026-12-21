export const REPORT_STATUS_STEPS = [
  { id: 'received', label: 'Recibido' },
  { id: 'review', label: 'En revisión' },
  { id: 'assigned', label: 'Asignado' },
  { id: 'in_progress', label: 'En proceso' },
  { id: 'resolved', label: 'Resuelto' },
]

export const REPORT_STATUS_META = {
  received: { label: 'Recibido', color: '#2F8FE0' },
  review: { label: 'En revisión', color: '#9A7426' },
  assigned: { label: 'Asignado', color: '#7C5CBF' },
  in_progress: { label: 'En proceso', color: '#E07A2F' },
  resolved: { label: 'Resuelto', color: '#2F9B6A' },
  dismissed: { label: 'No corresponde', color: '#8A8F98' },
}

export function statusLabel(status) {
  return REPORT_STATUS_META[status]?.label || status || 'Recibido'
}

export function statusColor(status) {
  return REPORT_STATUS_META[status]?.color || '#2F8FE0'
}
