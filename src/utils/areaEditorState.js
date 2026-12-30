import { SAMPLE_NOTES, byOrder, isSampleContact, isSampleReference, isSampleService, spotOfLocation } from '../data/areaCatalog.js'
import { foldText } from '../data/neighborhoodsContent.js'

export const newId = () => crypto.randomUUID()

const text = (value) => String(value ?? '')
const filled = (value) => Boolean(text(value).trim())
const isWeb = (value) => /^https?:\/\/\S+\.\S+/i.test(text(value).trim())
const isEmail = (value) => /^\S+@\S+\.\S+$/.test(text(value).trim())
const lines = (value) =>
  text(value)
    .split('\n')
    .map((line) => line.trim())
    .filter(Boolean)
const withIds = (items) => (Array.isArray(items) ? items : []).map((item) => ({ ...item, id: text(item.id) || newId() }))

export const LIMITS = { services: 30, schools: 24, procedures: 40, notices: 12, offices: 80 }

export const newService = () => serviceToForm({ id: newId() })
export const newSchool = () => ({ id: newId(), name: '', discipline: '', schedule: '', venue: '', description: '', imageUrl: '' })
export const newProcedure = () => ({ id: newId(), name: '', description: '', steps: '', linkUrl: '', linkLabel: '', contactPhone: '', contactEmail: '', contactNote: '' })
export const newNotice = () => ({ id: newId(), title: '', message: '', linkUrl: '', linkLabel: '', variant: 'info', dismissible: true })
export const newOffice = () => ({ id: newId(), isNew: true, name: '', iconKey: 'building', description: '', activities: '' })

export function serviceToForm(service) {
  const { contactSection = {}, gallerySection = {}, authoritySection = {} } = service
  return {
    ...service,
    ...Object.fromEntries(['title', 'description', 'mode', 'imageUrl', 'personInCharge', 'generalObjective'].map((key) => [key, text(service[key])])),
    projects: withIds(service.projects),
    contactSection: { enabled: Boolean(contactSection.enabled), title: text(contactSection.title) || 'Contacto', items: withIds(contactSection.items) },
    gallerySection: { enabled: Boolean(gallerySection.enabled), title: text(gallerySection.title) || 'Galería de fotos', images: withIds(gallerySection.images) },
    authoritySection: {
      enabled: Boolean(authoritySection.enabled),
      title: text(authoritySection.title) || 'Autoridades a cargo',
      intro: text(authoritySection.intro),
      people: withIds(authoritySection.people),
    },
  }
}

export const EMPTY_AREA = { title: '', description: '', coverImage: '', iconKey: '', isActive: true }

export const areaToForm = (area) => Object.fromEntries(Object.entries(EMPTY_AREA).map(([key, empty]) => [key, area[key] ?? empty]))

/** Los datos de muestra que grababa el módulo anterior no entran: al guardar, se limpian solos. */
export function profileToForm(slug, profile) {
  const { director = {}, location = {}, schoolsSection, proceduresSection, announcementsSection } = profile || {}
  const spot = spotOfLocation(location)
  return {
    heroTag: foldText(profile?.heroTag) === 'gestion municipal' ? '' : text(profile?.heroTag),
    mission: text(profile?.mission),
    director: {
      name: text(director.name) === 'Autoridad a confirmar' ? '' : text(director.name),
      role: text(director.role),
      bio: text(director.bio),
      photoUrl: text(director.photoUrl),
    },
    contacts: (profile?.contactCards || [])
      .filter((card) => !isSampleContact(slug, card))
      .map((card, i) => ({ id: `contacto-${i}`, label: text(card.label), value: text(card.value), note: SAMPLE_NOTES.includes(text(card.note).trim()) ? '' : text(card.note) })),
    address: text(location.address),
    references: isSampleReference(location.references) ? '' : text(location.references),
    spot,
    mapEmbedUrl: spot ? text(location.mapEmbedUrl) : '',
    mapExternalUrl: spot ? text(location.mapExternalUrl) : '',
    services: byOrder(profile?.serviceBlocks).filter((service) => !isSampleService(service)).map(serviceToForm),
    schools: { navLabel: 'Escuelas', eyebrow: '', title: '', intro: '', ...schoolsSection, items: withIds(schoolsSection?.items) },
    procedures: {
      navLabel: 'Trámites',
      eyebrow: '',
      title: '',
      intro: '',
      ...proceduresSection,
      items: withIds(proceduresSection?.items).map((item) => ({ ...item, steps: (item.steps || []).join('\n') })),
    },
    announcements: { items: withIds(announcementsSection?.items) },
    notices: profile?.notices || [],
  }
}

export function profileToPayload(form) {
  const { contacts, address, references, mapEmbedUrl, mapExternalUrl, services, schools, procedures, announcements, spot, ...rest } = form
  return {
    ...rest,
    contactCards: contacts.map(({ label, value, note }) => ({ label, value, note })),
    location: { address, references, mapEmbedUrl: spot ? mapEmbedUrl : '', mapExternalUrl: spot ? mapExternalUrl : '' },
    serviceBlocks: services.map((service, i) => ({ ...service, sortOrder: (i + 1) * 10 })),
    schoolsSection: schools.items.length ? schools : null,
    proceduresSection: procedures.items.length ? { ...procedures, enabled: true, items: procedures.items.map((item) => ({ ...item, steps: lines(item.steps) })) } : null,
    announcementsSection: announcements.items.length ? { enabled: true, displayMode: 'inline', items: announcements.items } : null,
  }
}

export const officeToForm = (office) => ({ id: String(office.id), name: office.name, iconKey: office.iconKey, description: office.description, activities: office.activities.join('\n') })

export const officeToPayload = (office, i) => ({
  name: office.name.trim(),
  iconKey: office.iconKey,
  description: office.description.trim(),
  activities: lines(office.activities),
  sortOrder: (i + 1) * 10,
})

/** Lo justo para llegar de lo guardado a lo que se ve en el formulario. */
export function officeChanges(before, after) {
  const same = (a, b) => JSON.stringify(a) === JSON.stringify(b)
  const kept = new Set(after.map((office) => office.id))
  return {
    remove: before.filter((office) => !kept.has(office.id)),
    save: after.map((office, i) => ({ office, i })).filter(({ office, i }) => !same(before[i], office)),
  }
}

export function areaChecklist({ area, profile }) {
  return [
    { id: 'ar-title', label: 'Nombre', done: filled(area.title), required: true },
    { id: 'ar-text', label: 'Qué hace', done: filled(area.description), required: true },
    { id: 'ar-photo', label: 'Portada', done: Boolean(area.coverImage), required: false },
    { id: 'ar-contacts', label: 'Contacto', done: profile.contacts.some((item) => filled(item.value)), required: false },
    { id: 'ar-map', label: 'Ubicación', done: Boolean(profile.spot), required: false },
    { id: 'ar-boss', label: 'Quién está a cargo', done: filled(profile.director.name), required: false },
  ]
}

const badLink = (value) => filled(value) && !isWeb(value)
const LINK = 'El enlace tiene que empezar con https://.'

export function serviceProblem(service) {
  if (!filled(service.title)) return { id: 'sv-title', message: 'Falta el nombre del servicio.' }
  for (const item of service.projects) {
    if (!filled(item.title)) return { id: `sv-project-${item.id}`, message: 'Falta el nombre de un proyecto.' }
    if (badLink(item.linkUrl)) return { id: `sv-link-${item.id}`, message: LINK }
  }
  for (const item of service.contactSection.items) {
    const id = `sv-contact-${item.id}`
    if (item.type === 'link' ? !isWeb(item.url || item.value) : !filled(item.value)) return { id, message: item.type === 'link' ? LINK : 'Falta un dato de contacto.' }
    if (item.type === 'email' && !isEmail(item.value)) return { id, message: 'Revisá el correo.' }
  }
  const person = service.authoritySection.people.find((item) => !filled(item.name))
  if (person) return { id: `sv-person-${person.id}`, message: 'Falta el nombre de una persona.' }
  return null
}

/** Primer dato que falta o está mal: en qué pestaña, en qué ficha y qué campo. */
export function areaProblem({ area, profile, offices }) {
  if (!filled(area.title)) return { tab: 'datos', id: 'ar-title', message: 'Falta el nombre del área.' }
  if (!filled(area.description)) return { tab: 'datos', id: 'ar-text', message: 'Contá qué hace el área.' }
  const contact = profile.contacts.find((item) => !filled(item.value))
  if (contact) return { tab: 'datos', id: `ar-contact-${contact.id}`, message: 'Falta el teléfono, correo o enlace de un contacto.' }
  const { director } = profile
  if (!filled(director.name) && (filled(director.bio) || director.photoUrl)) return { tab: 'datos', id: 'ar-boss', message: 'Falta el nombre de quien está a cargo.' }
  for (const item of profile.services) {
    const problem = serviceProblem(item)
    if (problem) return { ...problem, tab: 'servicios', item: item.id }
  }
  for (const item of offices) {
    if (!filled(item.name)) return { tab: 'oficinas', item: item.id, id: 'of-name', message: 'Falta el nombre de la oficina.' }
  }
  for (const item of profile.schools.items) {
    if (!filled(item.name)) return { tab: 'escuelas', item: item.id, id: 'sc-name', message: 'Falta el nombre de la escuela o taller.' }
  }
  for (const item of profile.procedures.items) {
    const at = { tab: 'tramites', item: item.id }
    if (!filled(item.name)) return { ...at, id: 'pr-name', message: 'Falta el nombre del trámite.' }
    if (badLink(item.linkUrl)) return { ...at, id: 'pr-link', message: LINK }
    if (filled(item.contactEmail) && !isEmail(item.contactEmail)) return { ...at, id: 'pr-email', message: 'Revisá el correo.' }
  }
  for (const item of profile.announcements.items) {
    const at = { tab: 'avisos', item: item.id }
    if (!filled(item.title)) return { ...at, id: 'no-title', message: 'Falta el título del aviso.' }
    if (badLink(item.linkUrl)) return { ...at, id: 'no-link', message: LINK }
  }
  return null
}

