import { ROUTES } from '../utils/constants.js'
import { byOrder } from './areaCatalog.js'
import { foldText } from './neighborhoodsContent.js'

const text = (value) => String(value ?? '').trim()

/** Páginas de Gobierno: clave, ruta, nombre, ícono y descarga anticipada. */
export const GOVERNMENT_PAGES = [
  { key: 'intendencia', to: ROUTES.governmentIntendencia, label: 'Intendencia', icon: 'landmark', preload: 'governmentIntendencia' },
  { key: 'concejo', to: ROUTES.concejoDeliberante, label: 'Concejo Deliberante', icon: 'users', preload: 'governmentConcejoDeliberante' },
  { key: 'legislador', to: ROUTES.legisladorEste, label: 'Legislador', icon: 'scale', preload: 'governmentLegisladorEste' },
]

/** Los que mostraba el sitio antes de poder cargarlos desde el panel. */
export const FIRST_AXES = [
  'Planificación y coordinación interáreas',
  'Cercanía institucional con vecinos',
  'Seguimiento de obras y servicios estratégicos',
  'Transparencia y acceso a la información pública',
  'Articulación con instituciones locales',
  'Mejora continua de la atención ciudadana',
]

/** Lugares de una comisión del Concejo: campo guardado, nombre y cargo que guarda el panel. */
export const SEATS = [
  ['presidente', 'Preside', 'Presidente'],
  ['vicepresidente1', 'Vicepresidencia 1ª', 'Vicepresidente Primero'],
  ['vicepresidente2', 'Vicepresidencia 2ª', 'Vicepresidente Segundo'],
]

/** Teléfono de muestra que traía el módulo anterior: «+54 381 4XX-XXXX». */
export const realPhone = (value) => (/X{3}/i.test(text(value)) ? '' : text(value))

/** Lo escrito todo en mayúsculas se lee mejor como una oración. Las siglas sin vocales (HLT) y lo que va entre paréntesis quedan igual. */
export function calmTitle(value) {
  const raw = text(value)
  const [head] = raw.split('(')
  if (head !== head.toUpperCase() || !/[A-ZÁÉÍÓÚÑ]{4}/.test(head)) return raw
  const calm = head.replace(/\S+/g, (word) => (/[AEIOUÁÉÍÓÚÜY]/.test(word) ? word.toLowerCase() : word))
  return calm.charAt(0).toUpperCase() + calm.slice(1) + raw.slice(head.length)
}

const nameParts = (value) =>
  foldText(value)
    .split(/[^a-z]+/)
    .filter((part) => part.length > 1)

/** «Fátima Quiquinto» es «Fátima Yolanda Quiquinto»: el nombre corto entra entero en el largo. */
export function samePerson(a, b) {
  const [short, long] = [nameParts(a), nameParts(b)].sort((x, y) => x.length - y.length)
  return short.length > 1 && short.every((part) => long.includes(part))
}

export function initialsOf(name) {
  const parts = text(name).split(/\s+/)
  return `${parts[0]?.[0] || ''}${parts.length > 1 ? parts.at(-1)[0] : ''}`.toUpperCase()
}

const shown = (section, flag) => flag !== false && section?.enabled !== false

function officeContacts(raw) {
  if (raw.showContactPanel === false) return []
  return [
    { kind: 'phone', label: 'Teléfono', value: raw.showContactPhone === false ? '' : realPhone(raw.contactPhone) },
    { kind: 'email', label: 'Correo', value: raw.showContactEmail === false ? '' : text(raw.contactEmail) },
    { kind: 'hours', label: 'Horario de atención', value: raw.showOfficeHours === false ? '' : text(raw.officeHours) },
  ].filter((item) => item.value)
}

/** La presentación a veces repite el nombre como primer renglón. */
function cleanBio(bio, name) {
  const [first, ...rest] = text(bio).split('\n')
  return rest.length && samePerson(first, name) && nameParts(first).length <= nameParts(name).length ? rest.join('\n').trim() : text(bio)
}

const leader = (name, role, bio, photoUrl) => (text(name) ? { name: text(name), role: text(role), bio: cleanBio(bio, name), photoUrl: text(photoUrl) } : null)

export function publicIntendencia(content) {
  const raw = content || {}
  return {
    title: text(raw.heroTitle) || 'Intendencia',
    lead: text(raw.heroSubtitle),
    person: leader(raw.mayorName, raw.mayorRole, raw.mayorBio, raw.mayorPhotoUrl),
    contacts: officeContacts(raw),
    axes: !content || raw.showManagementAxes === false ? [] : (raw.axes || FIRST_AXES).map(text).filter(Boolean),
  }
}

/** Leyes cargadas con el mismo texto: se muestran juntas, con todos sus números. */
function groupLaws(items) {
  const groups = new Map()
  for (const item of byOrder(items)) {
    const key = foldText(item.body).replace(/\s+/g, ' ').trim() || item.id
    const group = groups.get(key) || { id: item.id, labels: [], body: text(item.body) }
    group.labels.push(text(item.label).replace(/^ley\b/i, 'Ley') || `Ley ${text(item.number)}`)
    groups.set(key, group)
  }
  return [...groups.values()]
}

export function publicLegislador(content) {
  const raw = content || {}
  const person = leader(raw.legislatorName, raw.legislatorRole, raw.legislatorBio, raw.legislatorPhotoUrl)
  const { presentedProjects: projects, commissions, laws } = raw
  const years = shown(projects, raw.showPresentedProjects) ? (projects?.items || []).filter((item) => item.count > 0).sort((a, b) => a.year - b.year) : []
  return {
    title: text(raw.heroTitle) || 'Legislador por el Este',
    lead: text(raw.heroSubtitle),
    person,
    contacts: officeContacts(raw),
    projects: {
      title: text(projects?.title) || 'Proyectos presentados',
      intro: text(projects?.subtitle),
      years,
      total: years.reduce((sum, item) => sum + item.count, 0),
      fileUrl: raw.showProjectsPdfButton === false ? '' : text(raw.projectsPdfUrl),
    },
    commissions: {
      title: text(commissions?.title) || 'Comisiones que integra',
      intro: text(commissions?.subtitle),
      items: (shown(commissions, raw.showCommissions) ? byOrder(commissions?.items) : []).map((item) => ({
        id: item.id,
        name: calmTitle(item.name),
        role: calmTitle(item.roleLabel),
        holder: samePerson(item.roleHolder, person?.name) ? '' : text(item.roleHolder),
        detail: text(item.competencies),
      })),
    },
    laws: {
      title: text(laws?.title) || 'Leyes',
      intro: text(laws?.subtitle),
      groups: shown(laws, raw.showLaws) ? groupLaws(laws?.items) : [],
    },
  }
}

const cleanFunction = (section) => ({
  ...section,
  title: calmTitle(section.title),
  subsections: byOrder(section.subsections).map((part) => ({ ...part, listGroups: byOrder(part.listGroups) })),
})

export function publicConcejo(content) {
  const raw = content || {}
  const president = leader(raw.presidentName, raw.presidentRole, raw.presidentBio, raw.presidentPhotoUrl)
  const people = [
    ...(president ? [{ ...president, id: 'presidencia', contacts: [] }] : []),
    ...byOrder(raw.members)
      .filter((member) => !samePerson(member.name, president?.name))
      .map((member) => ({
        id: member.id,
        name: text(member.name),
        role: text(member.role),
        bio: text(member.bio),
        photoUrl: text(member.photoUrl),
        period: text(member.period),
        contacts: [
          { kind: 'phone', label: 'Teléfono', value: realPhone(member.phone) },
          { kind: 'email', label: 'Correo', value: text(member.email) },
        ].filter((item) => item.value),
      })),
  ]
  const { commissions, mainFunctions } = raw
  // Se muestra el nombre de la ficha: si lo corrigen ahí, cambia en todos lados.
  const seat = (name, label) => {
    const person = people.find((item) => samePerson(item.name, name))
    return { name: person?.name || text(name), label, personId: person?.id || '' }
  }
  const items = (shown(commissions) ? byOrder(commissions?.items) : []).map((item) => ({
    id: item.id,
    number: text(item.number),
    name: calmTitle(item.name),
    coordinating: item.kind === 'coordinating',
    seats: SEATS.filter(([key]) => text(item[key]?.name)).map(([key, label]) => seat(item[key].name, label)),
  }))
  // La coordinadora la forman quienes presiden las demás.
  const heads = items.filter((item) => !item.coordinating && item.seats[0]?.label === 'Preside').map((item) => item.seats[0].name)
  for (const item of items) {
    if (!item.coordinating) continue
    item.heads = heads.filter((name, i) => heads.findIndex((other) => samePerson(other, name)) === i).map((name) => seat(name, ''))
  }
  return {
    title: text(raw.heroTitle) || 'Concejo Deliberante',
    lead: text(raw.heroSubtitle),
    logoUrl: text(raw.introLogoUrl),
    about: { title: text(raw.introTitle) || 'Qué es el Concejo', paragraphs: (raw.introParagraphs || []).map(text).filter(Boolean) },
    people: people.map((person) => ({
      ...person,
      commissions: items.flatMap((item) => item.seats.filter((s) => s.personId === person.id).map((s) => ({ id: item.id, name: item.name, label: s.label }))),
    })),
    commissions: { title: text(commissions?.title) || 'Comisiones de trabajo', intro: text(commissions?.subtitle), items },
    functions: { title: text(mainFunctions?.title) || 'Qué hace el Concejo', items: shown(mainFunctions) ? byOrder(mainFunctions?.sections).map(cleanFunction) : [] },
    info: {
      title: text(raw.contactSectionTitle) || 'Sesiones y contacto',
      intro: text(raw.contactSectionSubtitle),
      note: text(raw.sessionsNote),
      ways: [
        { kind: 'date', label: text(raw.sessionsTitle) || 'Sesiones', value: text(raw.sessionsSchedule), note: text(raw.sessionsLocation) },
        { kind: 'date', label: 'Reuniones de comisión', value: text(raw.commissionsSchedule) },
        { kind: 'phone', label: 'Teléfono', value: realPhone(raw.contactPhone) },
        { kind: 'email', label: 'Correo', value: text(raw.contactEmail) },
        { kind: 'hours', label: 'Horario de atención', value: text(raw.contactHours) },
        { kind: 'place', label: 'Dirección', value: text(raw.contactAddress) },
      ].filter((item) => item.value),
    },
  }
}
