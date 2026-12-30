import { foldText } from './neighborhoodsContent.js'

/** Íconos que puede llevar un área u oficina: nombre para el panel y color. */
export const AREA_ICONS = {
  handHeart: ['Acompañamiento', 'red'],
  briefcase: ['Trabajo', 'blue'],
  drama: ['Cultura', 'pink'],
  trophy: ['Deportes', 'sun'],
  hardHat: ['Obras', 'sun'],
  leaf: ['Ambiente', 'green'],
  megaphone: ['Comunicación', 'violet'],
  shield: ['Seguridad', 'blue'],
  pencilRuler: ['Asesoría técnica', 'violet'],
  map: ['Catastro', 'green'],
  calculator: ['Contaduría', 'blue'],
  idCard: ['Personal', 'pink'],
  store: ['Comercio', 'red'],
  receipt: ['Rentas', 'green'],
  trafficCone: ['Tránsito', 'sun'],
  inbox: ['Mesa de entradas', 'blue'],
  archive: ['Archivo', 'violet'],
  recycle: ['Reciclaje', 'green'],
  landmark: ['Gobierno', 'blue'],
  coins: ['Tesorería', 'sun'],
  stamp: ['Despacho', 'pink'],
  building: ['Edificio', 'blue'],
  users: ['Personas', 'violet'],
  heart: ['Salud y cuidado', 'red'],
  clipboard: ['Gestión', 'sun'],
  bookOpen: ['Educación', 'blue'],
  mapPin: ['Territorio', 'green'],
  sparkles: ['Programas', 'pink'],
  graduationCap: ['Escuelas', 'violet'],
  bus: ['Transporte', 'blue'],
  truck: ['Servicios', 'sun'],
  lightbulb: ['Alumbrado', 'sun'],
  droplets: ['Agua', 'blue'],
  treePine: ['Espacios verdes', 'green'],
  music: ['Música', 'pink'],
  baby: ['Infancia', 'pink'],
  accessibility: ['Discapacidad', 'blue'],
  scale: ['Legales', 'violet'],
  calendar: ['Eventos', 'red'],
  wrench: ['Mantenimiento', 'sun'],
  house: ['Vivienda', 'green'],
  paw: ['Animales', 'red'],
}

export const toneOf = (iconKey) => (AREA_ICONS[iconKey] || AREA_ICONS.building)[1]

const GUESSES = [
  [/punto verde|recicl/, 'recycle'],
  [/social|familia/, 'handHeart'],
  [/empleo|trabajo/, 'briefcase'],
  [/cultura/, 'drama'],
  [/deporte/, 'trophy'],
  [/obras/, 'hardHat'],
  [/comercio|bromatolog/, 'store'],
  [/ambiente/, 'leaf'],
  [/medios|comunicacion|prensa/, 'megaphone'],
  [/seguridad/, 'shield'],
  [/asesoria tecnica/, 'pencilRuler'],
  [/legal|letrada|juridic/, 'scale'],
  [/catastro/, 'map'],
  [/contadur|hacienda/, 'calculator'],
  [/personal|sueldo/, 'idCard'],
  [/renta/, 'receipt'],
  [/transito/, 'trafficCone'],
  [/entrada/, 'inbox'],
  [/archivo/, 'archive'],
  [/gobierno/, 'landmark'],
  [/tesorer/, 'coins'],
  [/despacho/, 'stamp'],
  [/salud/, 'heart'],
  [/educacion|escuela/, 'graduationCap'],
  [/turismo/, 'mapPin'],
]

/** El que corresponde por el nombre, mientras nadie elija otro. */
export const guessAreaIcon = (title) => GUESSES.find(([test]) => test.test(foldText(title)))?.[1] || 'building'

export const areaIcon = (area) => (AREA_ICONS[area.iconKey] ? area.iconKey : guessAreaIcon(area.title))

const text = (value) => String(value ?? '').trim()

/* Con el módulo anterior, guardar un área grababa también los datos de muestra que nadie había cambiado. */
const SAMPLE_REFERENCE = 'Atención presencial en el edificio central.'
export const SAMPLE_NOTES = ['Consultas generales', 'Canal administrativo']
const SAMPLE_SPOT = { lat: -26.2366, lng: -65.2852 }

export const isSampleContact = (slug, { value, note }) =>
  (text(value) === '+54 381 400-1200' && text(note) === 'Consultas generales') ||
  (text(value) === `${slug.replace(/-/g, '')}@trancas.gob.ar` && text(note) === 'Canal administrativo')
export const isSampleService = (service) => /^Próximamente publicaremos el detalle/.test(text(service.description))
/** La modalidad no dice nada cuando repite el nombre del área. */
export const modeOf = (area, service) => (foldText(service.mode) === foldText(area.title) ? '' : service.mode)
export const isSampleReference = (value) => text(value) === SAMPLE_REFERENCE

const SPOTS = [/mlat=(-?[\d.]+)&mlon=(-?[\d.]+)/, /!3d(-?[\d.]+)!4d(-?[\d.]+)/, /[?&](?:q|query|destination)=(-?\d+\.\d+),\s*(-?\d+\.\d+)/, /@(-?\d+\.\d+),(-?\d+\.\d+)/]

/** El punto del mapa sale de los enlaces guardados: no hay otro campo para eso. */
export function spotOfLocation(location) {
  for (const link of [location?.mapExternalUrl, location?.mapEmbedUrl]) {
    const url = text(link).replace(/%2C/gi, ',')
    for (const pattern of SPOTS) {
      const [, lat, lng] = (url.match(pattern) || []).map(Number)
      if (!lat || !lng) continue
      return lat === SAMPLE_SPOT.lat && lng === SAMPLE_SPOT.lng ? null : { lat, lng }
    }
  }
  return null
}

export const linksOfSpot = ({ lat, lng }) => ({
  mapEmbedUrl: `https://www.google.com/maps?q=${lat},${lng}&z=17&output=embed`,
  mapExternalUrl: `https://www.google.com/maps/search/?api=1&query=${lat},${lng}`,
})

export function contactKind(value) {
  const raw = text(value)
  if (/^\S+@\S+\.\S+$/.test(raw)) return 'email'
  if (/^https?:\/\//i.test(raw)) return 'link'
  if (!/[^\d\s()+\-./]/.test(raw) && raw.replace(/\D/g, '').length >= 6) return 'phone'
  return 'text'
}

/** Respeta el orden elegido; los que no tienen, quedan como estaban. */
export const byOrder = (items) =>
  (Array.isArray(items) ? items : []).map((item, i) => ({ item, at: Number(item.sortOrder) || (i + 1) * 10 })).sort((a, b) => a.at - b.at).map(({ item }) => item)

/** Lo que se muestra de un área: solo lo que está cargado de verdad. */
export function publicProfile(slug, raw) {
  const { director = {}, location = {} } = raw || {}
  const tag = text(raw?.heroTag)
  const name = text(director.name)
  const spot = spotOfLocation(location)
  return {
    tag: foldText(tag) === 'gestion municipal' ? '' : tag,
    mission: text(raw?.mission),
    director:
      name && name !== 'Autoridad a confirmar'
        ? { name, role: text(director.role), bio: text(director.bio), photoUrl: text(director.photoUrl) }
        : null,
    services: byOrder(raw?.serviceBlocks).filter((service) => text(service.title) && !isSampleService(service)),
    contacts: (raw?.contactCards || [])
      .filter((card) => text(card.value) && !isSampleContact(slug, card))
      .map((card) => ({ label: text(card.label), value: text(card.value), note: SAMPLE_NOTES.includes(text(card.note)) ? '' : text(card.note), kind: contactKind(card.value) })),
    address: text(location.address),
    references: isSampleReference(location.references) ? '' : text(location.references),
    spot,
    mapUrl: spot ? `https://www.google.com/maps/dir/?api=1&destination=${spot.lat},${spot.lng}` : '',
    schools: raw?.schoolsSection?.items?.length ? raw.schoolsSection : null,
    procedures: raw?.proceduresSection?.items?.length ? raw.proceduresSection : null,
    notices: raw?.announcementsSection?.items || [],
  }
}

const plural = (n, one, many) => (n ? `${n} ${n === 1 ? one : many}` : '')

export const topicCounts = (topics) =>
  topics
    ? [
        plural(topics.services.length, 'servicio', 'servicios'),
        plural(topics.procedures.length, 'trámite', 'trámites'),
        plural(topics.offices.length, 'oficina', 'oficinas'),
        plural(topics.schools.length, 'escuela', 'escuelas'),
      ].filter(Boolean)
    : []
