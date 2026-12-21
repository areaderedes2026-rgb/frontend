import { ROUTES } from '../utils/constants.js'
import { RADIO_CONFIG } from './radioConfig.js'

export const DEFAULT_HOME_LIVE_CONTENT = {
  headlineLine1: 'Trancas,',
  headlineLine2: 'tierra gaucha.',
  assistantPlaceholder: 'Preguntale a Trancas: “¿Dónde saco la licencia de conducir?”',
  assistantPlaceholderMobile: 'Preguntale a Trancas…',
  chips: [
    { id: 'farmacia', label: '¿Qué farmacia está de turno?', href: '#ahora-en-trancas' },
    { id: 'tasas', label: 'Pagar mis tasas', href: ROUTES.services },
    { id: 'recoleccion', label: '¿Cuándo pasa la recolección?', href: '#tu-barrio' },
    { id: 'eventos', label: 'Eventos de esta semana', href: ROUTES.events },
  ],
  pharmacy: {
    enabled: false,
    name: '',
    hours: '',
    note: '',
  },
  waste: {
    enabled: false,
    zone: '',
    time: '',
    note: '',
  },
  radio: {
    enabled: true,
    label: RADIO_CONFIG.label,
    subtitle: 'Radio municipal · En vivo',
    streamUrl: RADIO_CONFIG.streamUrl,
    pageUrl: RADIO_CONFIG.pageUrl,
  },
}

function cleanText(value, maxLen = 0) {
  const out = String(value || '').trim()
  if (!maxLen) return out
  return out.slice(0, maxLen)
}

function cleanBool(value, fallback = true) {
  if (typeof value === 'boolean') return value
  if (value === 0 || value === '0' || value === 'false') return false
  if (value === 1 || value === '1' || value === 'true') return true
  return fallback
}

function mapChip(raw, fallback, index) {
  const base = fallback || {}
  const label = cleanText(raw?.label ?? base.label, 80)
  const href = cleanText(raw?.href ?? base.href, 2048)
  if (!label) return null
  return {
    id: cleanText(raw?.id || base.id || `chip-${index + 1}`, 60),
    label,
    href: href || '#',
  }
}

function mapPharmacy(raw, fallback) {
  const src = raw && typeof raw === 'object' ? raw : {}
  const base = fallback || DEFAULT_HOME_LIVE_CONTENT.pharmacy
  return {
    enabled: cleanBool(src.enabled, base.enabled === true),
    name: cleanText(src.name ?? base.name, 120),
    hours: cleanText(src.hours ?? base.hours, 80),
    note: cleanText(src.note ?? base.note, 160),
  }
}

function mapWaste(raw, fallback) {
  const src = raw && typeof raw === 'object' ? raw : {}
  const base = fallback || DEFAULT_HOME_LIVE_CONTENT.waste
  return {
    enabled: cleanBool(src.enabled, base.enabled === true),
    zone: cleanText(src.zone ?? base.zone, 120),
    time: cleanText(src.time ?? base.time, 80),
    note: cleanText(src.note ?? base.note, 160),
  }
}

function mapRadio(raw, fallback) {
  const src = raw && typeof raw === 'object' ? raw : {}
  const base = fallback || DEFAULT_HOME_LIVE_CONTENT.radio
  return {
    enabled: cleanBool(src.enabled, base.enabled !== false),
    label: cleanText(src.label ?? base.label, 80) || DEFAULT_HOME_LIVE_CONTENT.radio.label,
    subtitle: cleanText(src.subtitle ?? base.subtitle, 120),
    streamUrl:
      cleanText(src.streamUrl ?? base.streamUrl, 2048) || RADIO_CONFIG.streamUrl,
    pageUrl: cleanText(src.pageUrl ?? base.pageUrl, 2048) || RADIO_CONFIG.pageUrl,
  }
}

export function mergeHomeLiveContent(base, incoming) {
  const defaults = base || DEFAULT_HOME_LIVE_CONTENT
  if (!incoming || typeof incoming !== 'object') {
    return {
      ...defaults,
      chips: defaults.chips.map((c) => ({ ...c })),
      pharmacy: { ...defaults.pharmacy },
      waste: { ...defaults.waste },
      radio: { ...defaults.radio },
    }
  }

  const chipsIncoming = Array.isArray(incoming.chips) ? incoming.chips : null
  const chips = (chipsIncoming && chipsIncoming.length
    ? chipsIncoming
    : defaults.chips
  )
    .map((chip, idx) => mapChip(chip, defaults.chips[idx], idx))
    .filter(Boolean)
    .slice(0, 8)

  return {
    headlineLine1: cleanText(incoming.headlineLine1 ?? defaults.headlineLine1, 40),
    headlineLine2: cleanText(incoming.headlineLine2 ?? defaults.headlineLine2, 48),
    assistantPlaceholder: cleanText(
      incoming.assistantPlaceholder ?? defaults.assistantPlaceholder,
      160,
    ),
    assistantPlaceholderMobile: cleanText(
      incoming.assistantPlaceholderMobile ?? defaults.assistantPlaceholderMobile,
      80,
    ),
    chips,
    pharmacy: mapPharmacy(incoming.pharmacy, defaults.pharmacy),
    waste: mapWaste(incoming.waste, defaults.waste),
    radio: mapRadio(incoming.radio, defaults.radio),
    updatedAt: incoming.updatedAt || null,
  }
}

export function hasPharmacyRow(pharmacy) {
  return Boolean(pharmacy?.enabled && String(pharmacy.name || '').trim())
}

export function hasWasteRow(waste) {
  return Boolean(waste?.enabled && (String(waste.zone || '').trim() || String(waste.time || '').trim()))
}

export function hasRadioRow(radio) {
  return Boolean(radio?.enabled && String(radio.label || '').trim())
}
