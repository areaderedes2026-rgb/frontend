import { useRef } from 'react'
import { useModalDialog } from '../../hooks/useModalDialog.js'
import { ContactWays } from '../areas/AreaPageParts.jsx'
import { NewsIcon } from '../news/NewsIcon.jsx'
import { Face } from './GovernmentParts.jsx'

/** Ficha de una persona del Concejo: quién es, cómo contactarla y qué comisiones integra. */
export function PersonDialog({ person, onClose }) {
  const ref = useRef(null)
  useModalDialog(ref, Boolean(person))

  return (
    <dialog
      ref={ref}
      className="nt-dlg go-dlg"
      aria-labelledby="go-persona"
      onCancel={(event) => {
        event.preventDefault()
        onClose()
      }}
      onClick={(event) => {
        if (event.target === ref.current) onClose()
      }}
    >
      {person ? (
        <div className="nt-dlg__in">
          <div className="nt-dlg__head">
            <div className="go-dlg__who">
              <span className="go-face go-face--big">
                <Face small name={person.name} photoUrl={person.photoUrl} />
              </span>
              <div>
                <h2 id="go-persona">{person.name}</h2>
                {person.role ? <p className="go-role">{person.role}</p> : null}
                {person.period ? <p className="go-period">Período {person.period}</p> : null}
              </div>
            </div>
            <button type="button" className="nt-dlg__close" aria-label="Cerrar" onClick={onClose}>
              <NewsIcon name="close" size={18} />
            </button>
          </div>
          <div className="nt-dlg__body">
            {person.bio ? (
              <section>
                <p className="go-bio">{person.bio}</p>
              </section>
            ) : null}
            {person.contacts.length ? (
              <section>
                <h3>Contacto</h3>
                <ContactWays items={person.contacts} />
              </section>
            ) : null}
            {person.commissions.length ? (
              <section>
                <h3>Comisiones que integra</h3>
                <ul className="go-list">
                  {person.commissions.map((item) => (
                    <li key={item.id} className="nt-c">
                      <b>{item.name}</b>
                      <small>{item.label}</small>
                    </li>
                  ))}
                </ul>
              </section>
            ) : null}
          </div>
        </div>
      ) : null}
    </dialog>
  )
}
