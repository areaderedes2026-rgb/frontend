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
