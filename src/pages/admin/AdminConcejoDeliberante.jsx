import { Collection, PhotoThumb } from '../../components/admin/areas/Collection.jsx'
import { Sublist } from '../../components/admin/areas/Sublist.jsx'
import { FlyerField } from '../../components/admin/events/FlyerField.jsx'
import { GovernmentEditor } from '../../components/admin/government/GovernmentEditor.jsx'
import { Field, HeadCard, LeaderCards, SectionCard, ShowCheck } from '../../components/admin/government/GovernmentFields.jsx'
import { SEATS, initialsOf } from '../../data/government.js'
import {
  LIMITS,
  OTHER,
  concejoProblem,
  concejoToForm,
  concejoToPayload,
  newCommission,
  newFunction,
  newMember,
  newPart,
  peopleOf,
} from '../../utils/governmentEditorState.js'

const STATE = { toForm: concejoToForm, toPayload: concejoToPayload, problemOf: concejoProblem }
const KEYS = ['presidentName', 'presidentRole', 'presidentBio', 'presidentPhotoUrl']
const partsOf = (form) => [
  ['datos', 'Datos'],
  ['integrantes', 'Integrantes', form.members.length + (form.presidentName.trim() ? 1 : 0)],
  ['comisiones', 'Comisiones', form.commissions.items.length],
  ['funciones', 'Funciones', form.mainFunctions.items.length],
]

function SeatSelect({ label, seat, people, onChange }) {
  const known = people.some((person) => person.id === seat.who)
  return (
    <label className="na-label">
      {label}
      <select className="na-input" value={known || seat.who === OTHER ? seat.who : ''} onChange={(event) => onChange({ ...seat, who: event.target.value })}>
        <option value="">Sin asignar</option>
        {people.map((person) => (
          <option key={person.id} value={person.id}>
            {person.name}
          </option>
        ))}
        {seat.name && !people.some((person) => person.name === seat.name) && seat.who === OTHER ? <option value={OTHER}>{seat.name} (no está en Integrantes)</option> : null}
      </select>
    </label>
  )
}

function DataPart({ form, on, patch, upload }) {
  return (
    <div className="na-editor">
      <div className="na-main">
        <section className="na-card">
          <h2>Qué es el Concejo</h2>
          <Field label="Título" maxLength={220} value={form.introTitle} onChange={on('introTitle')} />
          <Field label="Presentación, un párrafo por renglón" id="go-intro" rows={8} value={form.introParagraphs} onChange={on('introParagraphs')} />
        </section>
        <section className="na-card">
          <h2>Sesiones y reuniones</h2>
          <div className="na-two na-two--stack">
            <Field label="Cuándo son las sesiones" maxLength={220} value={form.sessionsSchedule} placeholder="Martes a las 9" onChange={on('sessionsSchedule')} />
            <Field label="Cuándo se reúnen las comisiones" maxLength={280} value={form.commissionsSchedule} placeholder="Jueves a las 9" onChange={on('commissionsSchedule')} />
          </div>
          <Field label="Dónde son las sesiones (opcional)" maxLength={280} value={form.sessionsLocation} placeholder="Salón de sesiones" onChange={on('sessionsLocation')} />
          <Field label="Aclaración (opcional)" rows={2} maxLength={1200} value={form.sessionsNote} onChange={on('sessionsNote')} />
        </section>
        <section className="na-card">
          <h2>Escudo o logo</h2>
          <FlyerField
            id="go-logo"
            noun="logo"
            hint="Se ve al lado del título."
            value={form.introLogoUrl}
            onChange={(introLogoUrl) => patch({ introLogoUrl })}
            disabled={upload.disabled}
            onBusy={upload.onBusy('logo')}
            notify={upload.notify}
          />
        </section>
        <HeadCard form={form} on={on} />
      </div>
      <aside className="na-aside" aria-label="Contacto">
        <section className="na-card">
          <h2>Contacto</h2>
          <p className="na-hint">Lo que no cargues no se muestra.</p>
          <Field label="Teléfono" type="tel" maxLength={80} value={form.contactPhone} placeholder="381 555 5555" onChange={on('contactPhone')} />
          <Field label="Correo" id="go-contactEmail" type="email" maxLength={180} value={form.contactEmail} onChange={on('contactEmail')} />
          <Field label="Dirección" maxLength={280} value={form.contactAddress} onChange={on('contactAddress')} />
          <Field label="Horario de atención" maxLength={180} value={form.contactHours} placeholder="Lunes a viernes de 7 a 13" onChange={on('contactHours')} />
        </section>
      </aside>
    </div>
  )
}

function MembersPart({ form, on, patch, list, upload }) {
  return (
    <div className="na-stack">
      {list.openId ? null : (
        <div className="na-one">
          <LeaderCards form={form} on={on} patch={patch} upload={upload} keys={KEYS} heading="Presidencia" nameId="go-president" roleHint="Presidente del Concejo Deliberante" bioMax={2000} />
        </div>
      )}
      <Collection
        {...list}
        items={form.members}
        max={LIMITS.members}
        words={{ one: 'a esta persona', add: 'Agregar concejal', none: 'Todavía no hay concejales', hint: 'Cargá a quienes integran el Concejo, además de la presidencia.' }}
        make={newMember}
        nameOf={(item) => item.name}
        metaOf={(item) => [item.role, item.period].filter(Boolean).join(' · ')}
        thumbOf={(item) => <PhotoThumb url={item.photoUrl}>{<span className="na-thumb go-thumb">{initialsOf(item.name) || '?'}</span>}</PhotoThumb>}
        focusId="go-member"
        onChange={(apply) => patch((prev) => ({ members: apply(prev.members) }))}
      >
        {(item, set) => (
          <>
            <section className="na-card">
              <Field label="Nombre" id="go-member" maxLength={180} value={item.name} onChange={(event) => set({ name: event.target.value })} />
              <div className="na-two na-two--stack">
                <Field label="Cargo" maxLength={180} value={item.role} onChange={(event) => set({ role: event.target.value })} />
                <Field label="Período" maxLength={80} value={item.period} placeholder="2023 — 2027" onChange={(event) => set({ period: event.target.value })} />
              </div>
              <div className="na-two na-two--stack">
                <Field label="Teléfono (opcional)" type="tel" maxLength={80} value={item.phone} onChange={(event) => set({ phone: event.target.value })} />
                <Field label="Correo (opcional)" id="go-member-email" type="email" maxLength={180} value={item.email} onChange={(event) => set({ email: event.target.value })} />
              </div>
              <Field label="Presentación (opcional)" rows={4} maxLength={1500} value={item.bio} onChange={(event) => set({ bio: event.target.value })} />
            </section>
            <section className="na-card">
              <h2>Foto</h2>
              <FlyerField
                id="go-face"
                noun="foto"
                hint="Cualquier foto donde se vea bien la cara: se recorta sola."
                value={item.photoUrl}
                onChange={(photoUrl) => set({ photoUrl })}
                disabled={upload.disabled}
                onBusy={upload.onBusy(item.id)}
                notify={upload.notify}
              />
            </section>
          </>
        )}
      </Collection>
    </div>
  )
}

function CommissionsPart({ form, list, changeItems, patchPart }) {
  const people = peopleOf(form)
  const nameOf = (seat) => (seat.who === OTHER ? seat.name : people.find((person) => person.id === seat.who)?.name)
  const headOf = (item) => {
    const head = nameOf(item.presidente)
    if (head) return `Preside ${head}`
    return item.kind === 'coordinating' ? 'La forman quienes presiden las demás' : 'Sin presidente'
  }
  return (
    <Collection
      {...list}
      items={form.commissions.items}
      max={LIMITS.commissions}
      words={{ one: 'esta comisión', add: 'Agregar comisión', none: 'Todavía no hay comisiones', hint: 'Cargá cada comisión y quiénes la integran.' }}
      make={newCommission}
      nameOf={(item) => item.name}
      metaOf={headOf}
      thumbOf={(item) => <span className="na-thumb go-thumb">{form.commissions.items.indexOf(item) + 1}</span>}
      focusId="go-com-name"
      onChange={changeItems('commissions')}
      intro={<SectionCard section={form.commissions} patch={patchPart('commissions')} titleHint="Comisiones de trabajo" />}
    >
      {(item, set) => (
        <section className="na-card">
          <Field label="Nombre de la comisión" id="go-com-name" maxLength={220} value={item.name} placeholder="Comisión de Hacienda" onChange={(event) => set({ name: event.target.value })} />
          <ShowCheck checked={item.kind === 'coordinating'} onChange={(value) => set({ kind: value ? 'coordinating' : 'standard' })}>
            La forman quienes presiden las demás comisiones
          </ShowCheck>
          {SEATS.slice(0, item.kind === 'coordinating' ? 1 : 3).map(([key, label]) => (
            <SeatSelect key={key} label={key === 'presidente' ? 'Presidencia' : label} seat={item[key]} people={people} onChange={(seat) => set({ [key]: seat })} />
          ))}
          <p className="na-hint">Las personas salen de la parte «Integrantes».</p>
        </section>
      )}
    </Collection>
  )
}

function FunctionsPart({ form, list, changeItems, patchPart }) {
  return (
    <Collection
      {...list}
      items={form.mainFunctions.items}
      max={LIMITS.functions}
      words={{ one: 'esta función', add: 'Agregar función', none: 'Todavía no hay funciones', hint: 'Explicá qué hace el Concejo, una función por ficha.' }}
      make={newFunction}
      nameOf={(item) => item.title}
      metaOf={(item) => (item.subsections.length ? `${item.subsections.length} ${item.subsections.length === 1 ? 'tema' : 'temas'}` : 'Solo texto')}
      thumbOf={(item) => <span className="na-thumb go-thumb">{form.mainFunctions.items.indexOf(item) + 1}</span>}
      focusId="go-fn-title"
      onChange={changeItems('mainFunctions')}
      intro={<SectionCard section={form.mainFunctions} patch={patchPart('mainFunctions')} titleHint="Qué hace el Concejo" intro={false} />}
    >
      {(item, set) => (
        <>
          <section className="na-card">
            <Field label="Nombre" id="go-fn-title" maxLength={220} value={item.title} placeholder="Función legislativa" onChange={(event) => set({ title: event.target.value })} />
            <Field label="Explicación, un párrafo por renglón" rows={4} value={item.paragraphs} onChange={(event) => set({ paragraphs: event.target.value })} />
            <p className="na-hint">Para resaltar una palabra, escribila entre dos asteriscos: **Ordenanzas**.</p>
          </section>
          <section className="na-card">
            <h2>Temas</h2>
            <Sublist
              items={item.subsections}
              max={LIMITS.parts}
              noun="tema"
              add="Agregar tema"
              make={newPart}
              nameOf={(part) => part.title}
              focusId={(part) => `go-part-${part.id}`}
              onChange={(apply) => set((prev) => ({ subsections: apply(prev.subsections) }))}
            >
              {(part, setPart) => (
                <>
                  <Field label="Tema" id={`go-part-${part.id}`} maxLength={220} value={part.title} placeholder="Ordenanzas" onChange={(event) => setPart({ title: event.target.value })} />
                  <Field label="Explicación, un párrafo por renglón" rows={3} value={part.paragraphs} onChange={(event) => setPart({ paragraphs: event.target.value })} />
                  {part.listGroups.map((group) => {
                    const setGroup = (next) => setPart({ listGroups: part.listGroups.map((other) => (other === group ? { ...group, ...next } : other)) })
                    return (
                      <div key={group.id} className="na-stack">
                        <Field label="Título de la lista (opcional)" maxLength={220} value={group.title} placeholder="Características" onChange={(event) => setGroup({ title: event.target.value })} />
                        <Field label="Puntos, uno por renglón" rows={3} value={group.items} onChange={(event) => setGroup({ items: event.target.value })} />
                      </div>
                    )
                  })}
                  <Field label="Ejemplos, uno por renglón (opcional)" rows={2} value={part.examples.items} onChange={(event) => setPart({ examples: { ...part.examples, items: event.target.value } })} />
                </>
              )}
            </Sublist>
          </section>
        </>
      )}
    </Collection>
  )
}

const PARTS = { datos: DataPart, integrantes: MembersPart, comisiones: CommissionsPart, funciones: FunctionsPart }

export function AdminConcejoDeliberante() {
  return (
    <GovernmentEditor page="concejo" state={STATE} partsOf={partsOf}>
      {(editor) => {
        const Part = PARTS[editor.part]
        return <Part {...editor} />
      }}
    </GovernmentEditor>
  )
}
