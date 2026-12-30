import { Sublist } from '../../components/admin/areas/Sublist.jsx'
import { GovernmentEditor } from '../../components/admin/government/GovernmentEditor.jsx'
import { Field, HeadCard, LeaderCards, OfficeContactCard, ShowCheck } from '../../components/admin/government/GovernmentFields.jsx'
import { LIMITS, intendenciaProblem, intendenciaToForm, intendenciaToPayload, newAxis } from '../../utils/governmentEditorState.js'

const STATE = { toForm: intendenciaToForm, toPayload: intendenciaToPayload, problemOf: intendenciaProblem }
const KEYS = ['mayorName', 'mayorRole', 'mayorBio', 'mayorPhotoUrl']

export function AdminIntendencia() {
  return (
    <GovernmentEditor page="intendencia" state={STATE}>
      {({ form, on, patch, upload }) => (
        <div className="na-editor">
          <div className="na-main">
            <LeaderCards form={form} on={on} patch={patch} upload={upload} keys={KEYS} heading="Quién está a cargo" roleHint="Intendente Municipal de Trancas" />
            <section className="na-card">
              <h2>Ejes de gestión</h2>
              <p className="na-hint">En qué se enfoca la gestión. Una frase corta por eje.</p>
              <Sublist
                items={form.axes}
                max={LIMITS.axes}
                noun="eje"
                add="Agregar eje"
                make={newAxis}
                nameOf={(item) => item.text}
                focusId={(item) => `go-axis-${item.id}`}
                onChange={(apply) => patch((prev) => ({ axes: apply(prev.axes) }))}
              >
                {(item, set) => <Field label="Eje" rows={1} id={`go-axis-${item.id}`} maxLength={200} value={item.text} onChange={(event) => set({ text: event.target.value.replace(/\n+/g, ' ') })} />}
              </Sublist>
              {form.axes.length ? <ShowCheck checked={form.showManagementAxes} onChange={(showManagementAxes) => patch({ showManagementAxes })} /> : null}
            </section>
          </div>
          <aside className="na-aside" aria-label="Contacto y encabezado">
            <OfficeContactCard form={form} on={on} patch={patch} />
            <HeadCard form={form} on={on} />
          </aside>
        </div>
      )}
    </GovernmentEditor>
  )
}
