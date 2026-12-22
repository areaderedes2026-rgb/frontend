/** "2026-12" → "Diciembre" (o "diciembre de 2026" con año); "2025" → "2025". */
export function periodLabel(period, { withYear = false } = {}) {
  const [year, month] = String(period || '').split('-')
  if (!month) return year
  const name = new Date(Number(year), Number(month) - 1, 1).toLocaleDateString('es-AR', { month: 'long' })
  return withYear ? `${name} de ${year}` : name.charAt(0).toUpperCase() + name.slice(1)
}
