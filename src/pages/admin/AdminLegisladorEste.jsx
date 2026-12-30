import { Collection } from '../../components/admin/areas/Collection.jsx'
import { Sublist } from '../../components/admin/areas/Sublist.jsx'
import { GovernmentEditor } from '../../components/admin/government/GovernmentEditor.jsx'
import { Field, HeadCard, LeaderCards, OfficeContactCard, PdfField, SectionCard } from '../../components/admin/government/GovernmentFields.jsx'
import {
  LIMITS,
  legisladorProblem,
  legisladorToForm,
  legisladorToPayload,
  newLaw,
  newLegislatorCommission,
  newYear,
  repeatedLaws,
  sameTextLaws,
} from '../../utils/governmentEditorState.js'

const STATE = { toForm: legisladorToForm, toPayload: legisladorToPayload, problemOf: legisladorProblem }
const KEYS = ['legislatorName', 'legislatorRole', 'legislatorBio', 'legislatorPhotoUrl']
const partsOf = (form) => [
  ['datos', 'Datos'],
  ['proyectos', 'Proyectos'],
  ['comisiones', 'Comisiones', form.commissions.items.length],
  ['leyes', 'Leyes', form.laws.items.length],
]

function LawWarnings({ items }) {
  const repeated = repeatedLaws(items)
  const same = sameTextLaws(items)
  if (!repeated.length && !same.length) return null
  return (
    <div className="na-warn na-warn--flat">
      {repeated.length ? <p>Cargada más de una vez: ley {repeated.join(', ')}.</p> : null}
      {same.length ? <p>Con el mismo texto que otra: {same.map((item) => item.number).join(', ')}. En el sitio salen juntas; si es un error, corregí el texto.</p> : null}
    </div>
  )
}

export function AdminLegisladorEste() {
  return (
    <GovernmentEditor page="legislador" state={STATE} partsOf={partsOf}>
      {({ form, on, patch, part, list, upload, changeItems, patchPart }) => {
        const { presentedProjects: projects, commissions, laws } = form
        if (part === 'proyectos') {
          return (
            <div className="na-one na-stack">
              <section className="na-card">
                <h2>Proyectos por año</h2>
                <Sublist
                  items={projects.items}
                  max={LIMITS.years}
                  noun="año"
                  add="Agregar año"
                  make={newYear}
                  nameOf={(item) => item.year}
                  focusId={(item) => `go-count-${item.id}`}
                  onChange={changeItems('presentedProjects')}
                >
                  {(item, set) => (
                    <div className="na-two">
                      <Field label="Año" id={`go-year-${item.id}`} inputMode="numeric" maxLength={4} value={item.year} onChange={(event) => set({ year: event.target.value })} />
                      <Field label="Cantidad" id={`go-count-${item.id}`} inputMode="numeric" maxLength={5} value={item.count} onChange={(event) => set({ count: event.target.value })} />
                    </div>
                  )}
                </Sublist>
              </section>
              <section className="na-card">
                <h2>PDF con todos los proyectos</h2>
                <PdfField id="go-pdf" value={form.projectsPdfUrl} onChange={(projectsPdfUrl) => patch({ projectsPdfUrl })} upload={upload} />
              </section>
              <SectionCard section={projects} patch={patchPart('presentedProjects')} titleHint="Proyectos presentados" />
            </div>
          )
        }
        if (part === 'comisiones') {
          return (
            <Collection
              {...list}
              items={commissions.items}
              max={LIMITS.legislatorCommissions}
              words={{ one: 'esta comisión', add: 'Agregar comisión', none: 'Todavía no hay comisiones', hint: 'Cargá las comisiones de la Legislatura que integra.' }}
              make={newLegislatorCommission}
              nameOf={(item) => item.name}
              metaOf={(item) => item.roleLabel}
              thumbOf={(item) => <span className="na-thumb go-thumb">{commissions.items.indexOf(item) + 1}</span>}
              focusId="go-com-name"
              onChange={changeItems('commissions')}
              intro={<SectionCard section={commissions} patch={patchPart('commissions')} titleHint="Comisiones que integra" />}
            >
              {(item, set) => (
                <section className="na-card">
                  <Field label="Nombre de la comisión" id="go-com-name" maxLength={240} value={item.name} placeholder="Comisión de Cultura" onChange={(event) => set({ name: event.target.value })} />
                  <Field label="Qué cargo tiene" maxLength={80} value={item.roleLabel} placeholder="Presidente" onChange={(event) => set({ roleLabel: event.target.value })} />
                  <Field label="De qué se ocupa (opcional)" rows={5} maxLength={2500} value={item.competencies} onChange={(event) => set({ competencies: event.target.value })} />
                </section>
              )}
            </Collection>
          )
        }
        if (part === 'leyes') {
          return (
            <div className="na-one na-stack">
              {list.openId ? null : <LawWarnings items={laws.items} />}
              <Collection
                {...list}
                items={laws.items}
                max={LIMITS.laws}
                words={{ one: 'esta ley', add: 'Agregar ley', none: 'Todavía no hay leyes', hint: 'Cargá el número y de qué trata cada una.' }}
                make={newLaw}
                nameOf={(item) => (item.number ? `Ley ${item.number}` : '')}
                metaOf={(item) => item.body}
                thumbOf={(item) => <span className="na-thumb go-thumb">{laws.items.indexOf(item) + 1}</span>}
                focusId="go-law-number"
                onChange={changeItems('laws')}
                intro={<SectionCard section={laws} patch={patchPart('laws')} titleHint="Leyes" />}
              >
                {(item, set) => (
                  <section className="na-card">
                    <Field label="Número de ley" id="go-law-number" maxLength={40} value={item.number} placeholder="9840" onChange={(event) => set({ number: event.target.value })} />
                    <Field label="De qué trata" rows={6} maxLength={4000} value={item.body} onChange={(event) => set({ body: event.target.value })} />
                  </section>
                )}
              </Collection>
            </div>
          )
        }
        return (
          <div className="na-editor">
            <div className="na-main">
              <LeaderCards form={form} on={on} patch={patch} upload={upload} keys={KEYS} heading="Quién es" roleHint="Legislador Provincial" />
            </div>
            <aside className="na-aside" aria-label="Contacto y encabezado">
              <OfficeContactCard form={form} on={on} patch={patch} />
              <HeadCard form={form} on={on} />
            </aside>
          </div>
        )
      }}
    </GovernmentEditor>
  )
}
