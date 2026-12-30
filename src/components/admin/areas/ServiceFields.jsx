import { newId } from '../../../utils/areaEditorState.js'
import { SERVICE_CONTACT_TYPES } from '../../../utils/serviceContacts.js'
import { FlyerField } from '../events/FlyerField.jsx'
import { PhotoListField } from '../works/PhotoListField.jsx'
import { Sublist } from './Sublist.jsx'

const HINTS = { phone: '381 555 5555', whatsapp: '381 555 5555', email: 'area@gmail.com', link: 'https://…', text: 'Lunes a viernes de 7 a 13' }

/** Con algo cargado, se elige si esa parte se ve en el sitio. */
function ShowToggle({ section, count, onChange }) {
  if (!count) return null
  return (
    <label className="na-check">
      <input type="checkbox" checked={section.enabled} onChange={(event) => onChange({ enabled: event.target.checked })} />
      <span>
        <b>Mostrar en el sitio</b>
      </span>
    </label>
  )
}

/** Ficha de un servicio: la usan el área y quien solo tiene permiso sobre ese servicio. */
export function ServiceFields({ service, patch, disabled, onBusy, notify }) {
  const { contactSection: contact, gallerySection: gallery, authoritySection: authority } = service
  const on = (key) => (event) => patch({ [key]: event.target.value })
  /** Cambia una parte; lo primero que se carga la enciende. */
  const change = (section, key) => (apply) =>
    patch((prev) => {
      const items = apply(prev[section][key])
      return { [section]: { ...prev[section], [key]: items, enabled: prev[section][key].length ? prev[section].enabled : items.length > 0 } }
    })
  const setPart = (section) => (next) => patch((prev) => ({ [section]: { ...prev[section], ...next } }))
  const changeProjects = (apply) => patch((prev) => ({ projects: apply(prev.projects) }))

  return (
    <>
      <section className="na-card">
        <label className="na-label">
          Nombre del servicio
          <textarea
            id="sv-title"
            className="na-input na-title"
            rows={1}
            maxLength={180}
            value={service.title}
            placeholder="Licencia de conducir"
            onChange={(event) => patch({ title: event.target.value.replace(/\n/g, ' ') })}
          />
        </label>
        <label className="na-label">
          Descripción
          <textarea className="na-input" rows={8} maxLength={2200} value={service.description} placeholder="Qué es, para quién y qué hay que llevar" onChange={on('description')} />
        </label>
        <label className="na-label">
          Objetivo (opcional)
          <textarea className="na-input" rows={3} maxLength={3000} value={service.generalObjective} onChange={on('generalObjective')} />
        </label>
        <div className="na-two na-two--stack">
          <label className="na-label">
            Modalidad o tipo
            <input className="na-input" maxLength={140} value={service.mode} placeholder="Presencial" onChange={on('mode')} />
          </label>
          <label className="na-label">
            Persona a cargo
            <input className="na-input" maxLength={200} value={service.personInCharge} onChange={on('personInCharge')} />
          </label>
        </div>
      </section>

      <section className="na-card">
        <h2>Foto principal</h2>
        <FlyerField
          id="sv-photo"
          noun="foto"
          hint="Arrastrala acá o elegila. Queda mejor horizontal."
          value={service.imageUrl}
          onChange={(imageUrl) => patch({ imageUrl })}
          disabled={disabled}
          onBusy={(value) => onBusy('portada', value)}
          notify={notify}
        />
      </section>

      <section className="na-card">
        <h2>Contacto propio</h2>
        <p className="na-hint">Si no cargás ninguno, en el servicio se muestra el contacto del área.</p>
        <Sublist
          items={contact.items}
          max={12}
          noun="contacto"
          add="Agregar contacto"
          make={() => ({ id: newId(), type: 'phone', label: '', value: '', note: '', url: '' })}
          nameOf={(item) => item.label || item.value}
          focusId={(item) => `sv-contact-${item.id}`}
          onChange={change('contactSection', 'items')}
        >
          {(item, set) => (
            <>
              <div className="na-two na-two--stack">
                <label className="na-label">
                  Tipo
                  <select className="na-input" value={item.type} onChange={(event) => set({ type: event.target.value })}>
                    {SERVICE_CONTACT_TYPES.map((type) => (
                      <option key={type.value} value={type.value}>
                        {type.label}
                      </option>
                    ))}
                  </select>
                </label>
                <label className="na-label">
                  Dato
                  {item.type === 'link' ? (
                    <input id={`sv-contact-${item.id}`} type="url" className="na-input" maxLength={2048} value={item.url || item.value} placeholder={HINTS.link} onChange={(event) => set({ url: event.target.value, value: '' })} />
                  ) : (
                    <input id={`sv-contact-${item.id}`} className="na-input" maxLength={200} value={item.value} placeholder={HINTS[item.type]} onChange={(event) => set({ value: event.target.value })} />
                  )}
                </label>
              </div>
              <div className="na-two na-two--stack">
                <label className="na-label">
                  Nombre (opcional)
                  <input className="na-input" maxLength={80} value={item.label} placeholder="Turnos" onChange={(event) => set({ label: event.target.value })} />
                </label>
                <label className="na-label">
                  Aclaración (opcional)
                  <input className="na-input" maxLength={160} value={item.note} placeholder="De 8 a 12" onChange={(event) => set({ note: event.target.value })} />
                </label>
              </div>
            </>
          )}
        </Sublist>
        <ShowToggle section={contact} count={contact.items.length} onChange={setPart('contactSection')} />
      </section>

      <section className="na-card">
        <h2>Galería</h2>
        <PhotoListField
          id="sv-gallery"
          photos={gallery.images.map((image) => image.imageUrl).filter(Boolean)}
          max={24}
          disabled={disabled}
          captions={Object.fromEntries(gallery.images.map((image) => [image.imageUrl, image.caption]))}
          onCaption={(url, caption) => change('gallerySection', 'images')((images) => images.map((image) => (image.imageUrl === url ? { ...image, caption } : image)))}
          onChange={(apply) =>
            change('gallerySection', 'images')((images) =>
              apply(images.map((image) => image.imageUrl).filter(Boolean)).map((url) => images.find((image) => image.imageUrl === url) || { id: newId(), imageUrl: url, caption: '' }),
            )
          }
          onBusy={(value) => onBusy('galería', value)}
          notify={notify}
        />
        <ShowToggle section={gallery} count={gallery.images.length} onChange={setPart('gallerySection')} />
      </section>

      <section className="na-card">
        <h2>Equipo o autoridades</h2>
        <Sublist
          items={authority.people}
          max={12}
          noun="persona"
          add="Agregar persona"
          make={() => ({ id: newId(), name: '', role: '', bio: '', photoUrl: '' })}
          nameOf={(item) => item.name}
          focusId={(item) => `sv-person-${item.id}`}
          onChange={change('authoritySection', 'people')}
        >
          {(item, set) => (
            <>
              <div className="na-two na-two--stack">
                <label className="na-label">
                  Nombre
                  <input id={`sv-person-${item.id}`} className="na-input" maxLength={160} value={item.name} onChange={(event) => set({ name: event.target.value })} />
                </label>
                <label className="na-label">
                  Cargo
                  <input className="na-input" maxLength={180} value={item.role} onChange={(event) => set({ role: event.target.value })} />
                </label>
              </div>
              <label className="na-label">
                Sobre esta persona (opcional)
                <textarea className="na-input" rows={3} maxLength={1200} value={item.bio} onChange={(event) => set({ bio: event.target.value })} />
              </label>
              <FlyerField
                id={`sv-face-${item.id}`}
                noun="foto"
                hint="Queda mejor vertical, de frente."
                value={item.photoUrl}
                onChange={(photoUrl) => set({ photoUrl })}
                disabled={disabled}
                onBusy={(value) => onBusy(item.id, value)}
                notify={notify}
              />
            </>
          )}
        </Sublist>
        {authority.people.length ? (
          <div className="na-two na-two--stack">
            <label className="na-label">
              Título de esta parte
              <input className="na-input" maxLength={80} value={authority.title} onChange={(event) => setPart('authoritySection')({ title: event.target.value })} />
            </label>
            <label className="na-label">
              Presentación (opcional)
              <input className="na-input" maxLength={600} value={authority.intro} onChange={(event) => setPart('authoritySection')({ intro: event.target.value })} />
            </label>
          </div>
        ) : null}
        <ShowToggle section={authority} count={authority.people.length} onChange={setPart('authoritySection')} />
      </section>

      <section className="na-card">
        <h2>Proyectos</h2>
        <Sublist
          items={service.projects}
          max={40}
          noun="proyecto"
          add="Agregar proyecto"
          make={() => ({ id: newId(), title: '', description: '', status: '', imageUrl: '', linkUrl: '', linkLabel: '' })}
          nameOf={(item) => item.title}
          focusId={(item) => `sv-project-${item.id}`}
          onChange={changeProjects}
        >
          {(item, set) => (
            <>
              <div className="na-two na-two--stack">
                <label className="na-label">
                  Nombre
                  <input id={`sv-project-${item.id}`} className="na-input" maxLength={180} value={item.title} onChange={(event) => set({ title: event.target.value })} />
                </label>
                <label className="na-label">
                  Estado (opcional)
                  <input className="na-input" maxLength={120} value={item.status} placeholder="En marcha" onChange={(event) => set({ status: event.target.value })} />
                </label>
              </div>
              <label className="na-label">
                Descripción
                <textarea className="na-input" rows={3} maxLength={2200} value={item.description} onChange={(event) => set({ description: event.target.value })} />
              </label>
              <div className="na-two na-two--stack">
                <label className="na-label">
                  Enlace (opcional)
                  <input id={`sv-link-${item.id}`} type="url" className="na-input" maxLength={2048} value={item.linkUrl} placeholder="https://…" onChange={(event) => set({ linkUrl: event.target.value })} />
                </label>
                <label className="na-label">
                  Texto del enlace
                  <input className="na-input" maxLength={80} value={item.linkLabel} placeholder="Más información" onChange={(event) => set({ linkLabel: event.target.value })} />
                </label>
              </div>
              <FlyerField
                id={`sv-shot-${item.id}`}
                noun="foto"
                hint="Arrastrala acá o elegila."
                value={item.imageUrl}
                onChange={(imageUrl) => set({ imageUrl })}
                disabled={disabled}
                onBusy={(value) => onBusy(item.id, value)}
                notify={notify}
              />
            </>
          )}
        </Sublist>
      </section>
    </>
  )
}
