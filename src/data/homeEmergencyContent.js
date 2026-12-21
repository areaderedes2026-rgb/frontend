import { normalizeHeroOverlayOpacity } from '../utils/heroOverlay.js'
import { normalizeHeroToggle } from './servicesPageContent.js'
import { MUNICIPAL_WHATSAPP_PHONE } from '../utils/whatsapp.js'

export const HOME_EMERGENCY_DEFAULT_IMAGE = '/images/atencion-hero-bg.jpg'

export const EMERGENCY_ICON_OPTIONS = [
  { value: 'police', label: 'Escudo (comisaría)' },
  { value: 'fire', label: 'Llama (bomberos)' },
  { value: 'medical', label: 'Cruz (médicas)' },
  { value: 'civil', label: 'Alerta (defensa civil)' },
  { value: 'phone', label: 'Teléfono' },
]

export const DEFAULT_WHATSAPP_CTA = {
  eyebrow: 'Canal oficial',
  title: 'Trancas en tu WhatsApp',
  body: 'Consultá trámites, recibí avisos de tu barrio y novedades del municipio desde tu celular.',
  phone: MUNICIPAL_WHATSAPP_PHONE,
  message: 'Hola, quisiera hacer una consulta',
  alertsEnabled: false,
  alertsUrl: '',
  alertsMessage: 'Quiero recibir avisos de mi barrio: {barrio}',
  primaryLabel: 'Escribinos por WhatsApp',
  alertsLabel: 'Activar avisos del barrio',
  mockupNeighbor: '¿Cuándo pasa la recolección por mi barrio?',
  mockupReply: '¡Hola! Te respondemos a la brevedad.',
}

export const DEFAULT_HOME_EMERGENCY_CONTENT = {
  eyebrow: 'Emergencias',
  title: 'Ayuda inmediata, a un toque.',
  subtitle: '',
  imageUrl: HOME_EMERGENCY_DEFAULT_IMAGE,
  overlayOpacity: 65,
  showEyebrow: true,
  showTitle: true,
  showSubtitle: false,
  numbers: [
    {
      id: 'comisaria',
      label: 'Comisaría',
      phone: '381-4388140',
      description: 'Emergencias policiales',
      icon: 'police',
      isActive: true,
      sortOrder: 10,
    },
    {
      id: 'bomberos',
      label: 'Bomberos',
      phone: '381-5692310',
      description: 'Incendios y rescates',
      icon: 'fire',
      isActive: true,
      sortOrder: 20,
    },
    {
      id: 'misma',
      label: 'Emergencias médicas',
      phone: '107',
      description: 'Atención médica urgente',
      icon: 'medical',
      isActive: true,
      sortOrder: 30,
    },
    {
      id: 'defensa-civil',
      label: 'Defensa Civil',
      phone: '103',
      description: 'Riesgos y contingencias',
      icon: 'civil',
      isActive: true,
      sortOrder: 40,
    },
  ],
  whatsapp: { ...DEFAULT_WHATSAPP_CTA },
}

function cleanText(value, maxLen = 0) {
  const out = String(value || '').trim()
  if (!maxLen) return out
  return out.slice(0, maxLen)
}

function cleanNumber(value, fallback) {
  const n = Number(value)
  return Number.isFinite(n) ? n : fallback
}

export function inferEmergencyIcon(item) {
  const explicit = String(item?.icon || '').trim()
  if (EMERGENCY_ICON_OPTIONS.some((o) => o.value === explicit)) return explicit
  const hay = `${item?.id || ''} ${item?.label || ''} ${item?.description || ''}`.toLowerCase()
  if (/comis|polic|911/.test(hay)) return 'police'
  if (/bomb|fuego|incendio|100/.test(hay)) return 'fire'
  if (/m[eé]dic|salud|misma|sam|107/.test(hay)) return 'medical'
  if (/defensa|civil|103|riesgo/.test(hay)) return 'civil'
  return 'phone'
}

function mapNumberItem(raw, fallback, index) {
  const base = fallback || {}
  const merged = {
    id: cleanText(raw?.id || base.id || `emergencia-${index + 1}`, 60),
    label: cleanText(raw?.label || base.label, 120),
    phone: cleanText(raw?.phone || base.phone, 40),
    description: cleanText(raw?.description || base.description, 180),
    icon: cleanText(raw?.icon || base.icon, 40),
    isActive: normalizeHeroToggle(raw?.isActive, base.isActive !== false),
    sortOrder: Math.max(
      0,
      Math.round(cleanNumber(raw?.sortOrder, cleanNumber(base.sortOrder, index * 10))),
    ),
  }
  merged.icon = inferEmergencyIcon(merged)
  return merged
}

function mergeWhatsapp(incoming) {
  const d = DEFAULT_WHATSAPP_CTA
  const src = incoming && typeof incoming === 'object' ? incoming : {}
  return {
    eyebrow: cleanText(src.eyebrow ?? d.eyebrow, 80) || d.eyebrow,
    title: cleanText(src.title ?? d.title, 160) || d.title,
    body: cleanText(src.body ?? d.body, 500) || d.body,
    phone: cleanText(src.phone ?? d.phone, 40),
    message: cleanText(src.message ?? d.message, 400) || d.message,
    alertsEnabled: normalizeHeroToggle(src.alertsEnabled, d.alertsEnabled === true),
    alertsUrl: cleanText(src.alertsUrl ?? d.alertsUrl, 2048),
    alertsMessage: cleanText(src.alertsMessage ?? d.alertsMessage, 400),
    primaryLabel: cleanText(src.primaryLabel ?? d.primaryLabel, 80) || d.primaryLabel,
    alertsLabel: cleanText(src.alertsLabel ?? d.alertsLabel, 80) || d.alertsLabel,
    mockupNeighbor: cleanText(src.mockupNeighbor ?? d.mockupNeighbor, 240) || d.mockupNeighbor,
    mockupReply: cleanText(src.mockupReply ?? d.mockupReply, 240) || d.mockupReply,
  }
}

export function mergeHomeEmergencyContent(base, incoming) {
  const defaults = base || DEFAULT_HOME_EMERGENCY_CONTENT
  if (!incoming || typeof incoming !== 'object') {
    return { ...defaults, whatsapp: mergeWhatsapp(defaults.whatsapp), numbers: [...(defaults.numbers || [])] }
  }

  const numbersIncoming = Array.isArray(incoming.numbers) ? incoming.numbers : null

  return {
    eyebrow: cleanText(incoming.eyebrow ?? defaults.eyebrow, 80),
    title: cleanText(incoming.title ?? defaults.title, 160),
    subtitle: cleanText(incoming.subtitle ?? defaults.subtitle, 500),
    imageUrl: cleanText(incoming.imageUrl ?? defaults.imageUrl, 2048),
    overlayOpacity: normalizeHeroOverlayOpacity(
      incoming.overlayOpacity,
      defaults.overlayOpacity ?? 65,
    ),
    showEyebrow: normalizeHeroToggle(incoming.showEyebrow, defaults.showEyebrow !== false),
    showTitle: normalizeHeroToggle(incoming.showTitle, defaults.showTitle !== false),
    showSubtitle: normalizeHeroToggle(incoming.showSubtitle, defaults.showSubtitle !== false),
    numbers:
      numbersIncoming && numbersIncoming.length > 0
        ? numbersIncoming.map((item, idx) => mapNumberItem(item, defaults.numbers?.[idx], idx))
        : (defaults.numbers || []).map((item, idx) => mapNumberItem(item, item, idx)),
    whatsapp: mergeWhatsapp(incoming.whatsapp || defaults.whatsapp),
  }
}

export function getActiveEmergencyNumbers(content) {
  const merged = mergeHomeEmergencyContent(DEFAULT_HOME_EMERGENCY_CONTENT, content || {})
  return [...(merged.numbers || [])]
    .filter((item) => item && item.isActive !== false && (item.label || item.phone))
    .sort((a, b) => Number(a.sortOrder || 0) - Number(b.sortOrder || 0))
}

export function hasWhatsAppChannel(content) {
  const phone = mergeHomeEmergencyContent(DEFAULT_HOME_EMERGENCY_CONTENT, content).whatsapp?.phone
  return Boolean(String(phone || '').replace(/\D/g, ''))
}

export function hasWhatsAppAlerts(content) {
  const wa = mergeHomeEmergencyContent(DEFAULT_HOME_EMERGENCY_CONTENT, content).whatsapp
  if (!wa?.alertsEnabled) return false
  return Boolean(String(wa.alertsUrl || '').trim() || String(wa.alertsMessage || '').trim())
}
