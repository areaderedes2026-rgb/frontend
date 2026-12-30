import { byOrder } from '../data/areaCatalog.js'
import { FIRST_AXES, SEATS, calmTitle, realPhone, samePerson } from '../data/government.js'
import { newId } from './areaEditorState.js'

const text = (value) => String(value ?? '')
const filled = (value) => Boolean(text(value).trim())
const badEmail = (value) => filled(value) && !/^\S+@\S+\.\S+$/.test(text(value).trim())
const lines = (value) =>
  text(value)
    .split('\n')
    .map((line) => line.trim())
    .filter(Boolean)
const texts = (content, keys) => Object.fromEntries(keys.map((key) => [key, text(content?.[key])]))
const ordered = (items) => items.map((item, i) => ({ ...item, sortOrder: (i + 1) * 10 }))
const itemsOf = (section) => byOrder(section?.items).map((item) => ({ ...item, id: text(item.id) || newId() }))

export const LIMITS = { axes: 12, years: 12, legislatorCommissions: 24, laws: 80, members: 50, commissions: 20, functions: 12, parts: 12, intro: 6 }

const HEAD = ['heroEyebrow', 'heroTitle', 'heroSubtitle', 'heroImageUrl']

/** Contacto de un despacho: cada dato, con su propia marca de «mostrar». */
export const OFFICE_CONTACT = [
  ['contactPhone', 'showContactPhone', 'Teléfono', '381 555 5555', 80],
  ['contactEmail', 'showContactEmail', 'Correo', 'despacho@gmail.com', 180],
  ['officeHours', 'showOfficeHours', 'Horario de atención', 'Lunes a viernes de 7 a 13', 140],
]

function officeToForm(content) {
  const values = { ...texts(content, ['contactEmail', 'officeHours']), contactPhone: realPhone(content?.contactPhone) }
  const flags = OFFICE_CONTACT.map(([key, flag]) => [flag, !filled(values[key]) || (content?.showContactPanel !== false && content?.[flag] !== false)])
  return { ...values, ...Object.fromEntries(flags), showContactPanel: true, showContactNote: content?.showContactNote !== false }
}

/* Intendencia */
export const newAxis = () => ({ id: newId(), text: '' })

export const intendenciaToForm = (content) => ({
  ...texts(content, [...HEAD, 'mayorName', 'mayorRole', 'mayorBio', 'mayorPhotoUrl']),
  ...officeToForm(content),
  axes: (content?.axes || FIRST_AXES).map((axis, i) => ({ id: `eje-${i}`, text: axis })),
  showManagementAxes: content?.showManagementAxes !== false,
})

export const intendenciaToPayload = (form) => ({
  ...form,
  axes: form.axes.map((axis) => axis.text.trim()).filter(Boolean),
  showMayorPhoto: true,
  showMayorRole: true,
  showMayorBio: true,
})

export function intendenciaProblem(form) {
  if (!filled(form.mayorName)) return { id: 'go-name', message: 'Falta el nombre de quien está a cargo.' }
  if (badEmail(form.contactEmail)) return { id: 'go-contactEmail', message: 'Revisá el correo.' }
  const axis = form.axes.find((item) => !filled(item.text))
  if (axis) return { id: `go-axis-${axis.id}`, message: 'Hay un eje sin texto.' }
  return null
}

/* Legislador */
export const newYear = () => ({ id: newId(), year: String(new Date().getFullYear()), count: '' })
export const newLegislatorCommission = () => ({ id: newId(), name: '', roleLabel: 'Miembro', roleHolder: '', competencies: '' })
export const newLaw = () => ({ id: newId(), number: '', body: '' })

const sectionToForm = (section, flag) => ({ ...texts(section, ['title', 'subtitle']), enabled: section?.enabled !== false && flag !== false, items: itemsOf(section) })

export const legisladorToForm = (content) => ({
  ...texts(content, [...HEAD, 'legislatorName', 'legislatorRole', 'legislatorBio', 'legislatorPhotoUrl', 'projectsPdfUrl']),
  ...officeToForm(content),
  presentedProjects: {
    ...sectionToForm(content?.presentedProjects, content?.showPresentedProjects),
    items: itemsOf(content?.presentedProjects).map((item) => ({ ...item, year: text(item.year), count: text(item.count) })),
  },
  commissions: sectionToForm(content?.commissions, content?.showCommissions),
  laws: sectionToForm(content?.laws, content?.showLaws),
})

export const legisladorToPayload = (form) => ({
  ...form,
  presentedProjects: { ...form.presentedProjects, items: ordered(form.presentedProjects.items.map((item) => ({ ...item, year: Number(item.year), count: Number(item.count) }))) },
  commissions: { ...form.commissions, items: ordered(form.commissions.items.map((item, i) => ({ ...item, number: String(i + 1) }))) },
  laws: {
    ...form.laws,
    items: ordered(form.laws.items.map(({ label, ...item }) => ({ ...item, number: item.number.trim(), label: /^ley\s*[\d.]*$/i.test(text(label).trim()) ? `LEY ${item.number.trim()}` : text(label) }))),
  },
  showPresentedProjects: form.presentedProjects.enabled,
  showCommissions: form.commissions.enabled,
  showLaws: form.laws.enabled,
  showProjectsPdfButton: true,
  showLegislatorPhoto: true,
  showLegislatorRole: true,
  showLegislatorBio: true,
})

export function legisladorProblem(form) {
  if (!filled(form.legislatorName)) return { part: 'datos', id: 'go-name', message: 'Falta el nombre del legislador.' }
  if (badEmail(form.contactEmail)) return { part: 'datos', id: 'go-contactEmail', message: 'Revisá el correo.' }
  for (const item of form.presentedProjects.items) {
    const at = { part: 'proyectos', id: `go-year-${item.id}` }
    if (!/^(19|20)\d\d$/.test(item.year.trim())) return { ...at, message: 'Revisá el año: van cuatro números.' }
    if (!/^\d{1,5}$/.test(item.count.trim())) return { ...at, id: `go-count-${item.id}`, message: `Falta la cantidad de proyectos de ${item.year}.` }
    if (form.presentedProjects.items.some((other) => other !== item && other.year.trim() === item.year.trim())) return { ...at, message: `El año ${item.year} está cargado dos veces.` }
  }
  if (filled(form.projectsPdfUrl) && !/^https?:\/\/\S+\.\S+/i.test(form.projectsPdfUrl.trim())) return { part: 'proyectos', id: 'go-pdf', message: 'El enlace del PDF tiene que empezar con https://.' }
  const commission = form.commissions.items.find((item) => !filled(item.name))
  if (commission) return { part: 'comisiones', item: commission.id, id: 'go-com-name', message: 'Falta el nombre de la comisión.' }
  for (const item of form.laws.items) {
    if (!filled(item.number)) return { part: 'leyes', item: item.id, id: 'go-law-number', message: 'Falta el número de la ley.' }
  }
  return null
}

/** Números de ley cargados más de una vez. */
export const repeatedLaws = (items) => [...new Set(items.map((item) => item.number.trim()).filter((number, i, all) => number && all.indexOf(number) !== i))]

/** Leyes que comparten el mismo texto con otra: suele ser un copiado que quedó sin cambiar. */
export const sameTextLaws = (items) => items.filter((item) => filled(item.body) && items.some((other) => other !== item && other.body.trim() === item.body.trim()))

/* Concejo Deliberante */
export const PRESIDENT = 'presidencia'
export const OTHER = 'otra'
export const newMember = () => ({ id: newId(), name: '', role: 'Concejal', photoUrl: '', bio: '', email: '', phone: '', period: '' })
const emptySeat = () => ({ who: '', name: '', role: '' })
export const newCommission = () => ({ id: newId(), name: '', kind: 'standard', presidente: emptySeat(), vicepresidente1: emptySeat(), vicepresidente2: emptySeat() })
const newGroup = () => ({ id: newId(), title: '', items: '' })
export const newPart = () => ({ id: newId(), title: '', paragraphs: '', listGroups: [newGroup()], examples: { title: 'Ejemplos', items: '' } })
export const newFunction = () => ({ id: newId(), title: '', paragraphs: '', subsections: [] })

const CONCEJO_TEXTS = [
  ...HEAD,
  ...['introTitle', 'introLogoUrl', 'presidentName', 'presidentRole', 'presidentBio', 'presidentPhotoUrl'],
  ...['sessionsTitle', 'sessionsSchedule', 'sessionsLocation', 'sessionsNote', 'commissionsSchedule'],
  ...['contactSectionTitle', 'contactSectionSubtitle', 'contactEmail', 'contactAddress', 'contactHours'],
]

/** Todas las personas que pueden ocupar un lugar en una comisión. */
export const peopleOf = (form) => [
  ...(filled(form.presidentName) ? [{ id: PRESIDENT, name: form.presidentName.trim() }] : []),
  ...form.members.filter((member) => filled(member.name)).map((member) => ({ id: member.id, name: member.name.trim() })),
]

/** Se guarda quién es, no cómo se escribió: si después le corrigen el nombre, la comisión lo sigue. */
function seatToForm(seat, people) {
  const name = text(seat?.name)
  if (!filled(name)) return emptySeat()
  return { who: people.find((person) => samePerson(person.name, name))?.id || OTHER, name, role: text(seat.role) }
}

function seatToPayload(seat, people, role) {
  if (seat.who === OTHER) return { name: seat.name.trim(), role: seat.role || role }
  const person = people.find((item) => item.id === seat.who)
  if (!person) return { name: '', role: '' }
  return samePerson(person.name, seat.name) ? { name: seat.name, role: seat.role || role } : { name: person.name, role }
}

export function concejoToForm(content) {
  const base = {
    ...texts(content, CONCEJO_TEXTS),
    contactPhone: realPhone(content?.contactPhone),
    introParagraphs: (content?.introParagraphs || []).join('\n\n'),
    members: itemsOf({ items: content?.members }).map((member) => ({ ...newMember(), ...member, phone: realPhone(member.phone) })),
  }
  const people = peopleOf(base)
  return {
    ...base,
    commissions: {
      ...sectionToForm(content?.commissions),
      items: itemsOf(content?.commissions).map((item) => ({ ...item, ...Object.fromEntries(SEATS.map(([key]) => [key, seatToForm(item[key], people)])) })),
    },
    mainFunctions: {
      title: text(content?.mainFunctions?.title),
      enabled: content?.mainFunctions?.enabled !== false,
      items: byOrder(content?.mainFunctions?.sections).map((item) => ({
        ...item,
        title: calmTitle(item.title),
        paragraphs: (item.paragraphs || []).join('\n'),
        subsections: byOrder(item.subsections).map((part) => ({
          ...part,
          title: text(part.title),
          paragraphs: (part.paragraphs || []).join('\n'),
          listGroups: part.listGroups?.length ? byOrder(part.listGroups).map((group) => ({ ...group, title: text(group.title), items: (group.items || []).join('\n') })) : [{ id: `${part.id}-lista`, title: '', items: '' }],
          examples: { title: text(part.examples?.title) || 'Ejemplos', items: (part.examples?.items || []).join('\n') },
        })),
      })),
    },
  }
}

export function concejoToPayload(form) {
  const people = peopleOf(form)
  const { items: functions, ...mainFunctions } = form.mainFunctions
  return {
    ...form,
    introParagraphs: lines(form.introParagraphs),
    members: ordered(form.members),
    commissions: {
      ...form.commissions,
      items: ordered(
        form.commissions.items.map((item, i) => ({ ...item, number: String(i + 1), ...Object.fromEntries(SEATS.map(([key, , role]) => [key, seatToPayload(item[key], people, role)])) })),
      ),
    },
    mainFunctions: {
      ...mainFunctions,
      sections: ordered(
        functions.map((item, i) => ({
          ...item,
          number: String(i + 1),
          paragraphs: lines(item.paragraphs),
          subsections: ordered(
            item.subsections.map((part) => ({
              ...part,
              paragraphs: lines(part.paragraphs),
              listGroups: ordered(part.listGroups.map((group) => ({ ...group, items: lines(group.items) }))),
              examples: { ...part.examples, items: lines(part.examples.items) },
            })),
          ),
        })),
      ),
    },
  }
}

export function concejoProblem(form) {
  if (badEmail(form.contactEmail)) return { part: 'datos', id: 'go-contactEmail', message: 'Revisá el correo.' }
  if (lines(form.introParagraphs).length > LIMITS.intro) return { part: 'datos', id: 'go-intro', message: `La presentación admite hasta ${LIMITS.intro} párrafos.` }
  if (!filled(form.presidentName) && (filled(form.presidentBio) || form.presidentPhotoUrl)) return { part: 'integrantes', id: 'go-president', message: 'Falta el nombre de quien preside.' }
  for (const item of form.members) {
    if (!filled(item.name)) return { part: 'integrantes', item: item.id, id: 'go-member', message: 'Falta el nombre.' }
    if (badEmail(item.email)) return { part: 'integrantes', item: item.id, id: 'go-member-email', message: 'Revisá el correo.' }
  }
  const commission = form.commissions.items.find((item) => !filled(item.name))
  if (commission) return { part: 'comisiones', item: commission.id, id: 'go-com-name', message: 'Falta el nombre de la comisión.' }
  for (const item of form.mainFunctions.items) {
    const at = { part: 'funciones', item: item.id }
    if (!filled(item.title)) return { ...at, id: 'go-fn-title', message: 'Falta el nombre de la función.' }
    const long = item.subsections.find((part) => lines(part.paragraphs).length > 12 || lines(part.examples.items).length > 16 || part.listGroups.some((group) => lines(group.items).length > 20))
    if (long) return { ...at, id: `go-part-${long.id}`, message: 'Un tema admite hasta 12 párrafos, 20 puntos y 16 ejemplos.' }
  }
  return null
}
