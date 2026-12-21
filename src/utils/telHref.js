/** Teléfonos cortos de emergencia (AR): no anteponer 54. */
const SHORT_EMERGENCY = new Set(['100', '101', '103', '105', '107', '911', '112'])

export function digitsOfPhone(value) {
  return String(value || '').replace(/[^\d+]/g, '').replace(/(?!^)\+/g, '')
}

export function toTelHref(value) {
  let digits = digitsOfPhone(value).replace(/^\+/, '')
  if (!digits) return ''
  if (SHORT_EMERGENCY.has(digits)) return `tel:${digits}`
  if (digits.startsWith('54')) return `tel:+${digits}`
  digits = digits.replace(/^0+/, '')
  if (digits.length >= 8 && digits.length <= 10) return `tel:+54${digits}`
  return `tel:+${digits}`
}

export function formatPhoneDisplay(value) {
  const raw = String(value || '').trim()
  if (!raw) return ''
  if (/[^\d]/.test(raw) && raw.length > 3) return raw
  const digits = digitsOfPhone(raw).replace(/^\+/, '').replace(/^54/, '')
  if (digits.length === 10) return `${digits.slice(0, 3)}-${digits.slice(3)}`
  return raw
}
