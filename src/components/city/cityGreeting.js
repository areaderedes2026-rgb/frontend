export function getCityGreeting(now = new Date()) {
  const hour = now.getHours()
  const greeting =
    hour >= 6 && hour < 12 ? 'Buen día' : hour >= 12 && hour < 20 ? 'Buenas tardes' : 'Buenas noches'
  const isNight = hour < 6 || hour >= 20

  const longDate = now.toLocaleDateString('es-AR', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
  })
  const shortDate = now.toLocaleDateString('es-AR', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
  })

  return {
    greeting,
    isNight,
    longDate: capitalizeFirst(longDate),
    shortDate: capitalizeFirst(formatShortChip(shortDate)),
  }
}

function capitalizeFirst(value) {
  const text = String(value || '')
  if (!text) return ''
  return text.charAt(0).toUpperCase() + text.slice(1)
}

function formatShortChip(value) {
  return String(value || '')
    .replaceAll('.', '')
    .replace(',', '')
}

export function formatEventTime(isoString) {
  if (!isoString) return ''
  const d = new Date(isoString)
  if (Number.isNaN(d.getTime())) return ''
  return d.toLocaleTimeString('es-AR', { hour: '2-digit', minute: '2-digit', hour12: false })
}

export function isSameLocalDay(isoString, now = new Date()) {
  const d = new Date(isoString)
  if (Number.isNaN(d.getTime())) return false
  return (
    d.getFullYear() === now.getFullYear() &&
    d.getMonth() === now.getMonth() &&
    d.getDate() === now.getDate()
  )
}
