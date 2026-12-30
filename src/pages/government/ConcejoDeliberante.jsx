import { useEffect, useState } from 'react'
import { useLocation } from 'react-router-dom'
import { ChevronDown } from 'lucide-react'
import { ContactWays } from '../../components/areas/AreaPageParts.jsx'
import { Face, GovernmentPage, GovSection } from '../../components/government/GovernmentParts.jsx'
import { PersonDialog } from '../../components/government/PersonDialog.jsx'
import { NewsIcon } from '../../components/news/NewsIcon.jsx'

/** `**así**` se marca en negrita. */
function Rich({ children }) {
  return children.split(/\*\*([^*]+)\*\*/g).map((part, i) => (i % 2 ? <strong key={i}>{part}</strong> : part))
}

function PersonCard({ person, onOpen }) {
  const { length } = person.commissions
  // Sin nada más para contar, la tarjeta no se abre.
  const more = Boolean(person.bio || person.contacts.length || length)
  return (
    <li className="nt-c go-person">
      <div className="go-person__im">
        <Face name={person.name} photoUrl={person.photoUrl} sizes="(min-width: 1024px) 420px, 50vw" />
      </div>
      <div className="go-person__b">
        <h3>
          {more ? (
            <button type="button" onClick={() => onOpen(person.id)}>
              {person.name}
            </button>
          ) : (
            person.name
          )}
        </h3>
        {person.role ? <p className="go-role">{person.role}</p> : null}
        {length ? <p className="go-period">{length === 1 ? 'Integra 1 comisión' : `Integra ${length} comisiones`}</p> : null}
      </div>
    </li>
  )
}

function Seat({ seat, person, onOpen }) {
  const body = (
    <>
      <span className="go-face">
        <Face small name={person?.name || seat.name} photoUrl={person?.photoUrl} />
      </span>
      <span>
        <b>{seat.name}</b>
        {seat.label ? <small>{seat.label}</small> : null}
      </span>
    </>
  )
  return person ? (
    <button type="button" className="go-seat" onClick={() => onOpen(person.id)}>
      {body}
    </button>
  ) : (
    <div className="go-seat">{body}</div>
  )
}

function Commission({ item, personOf, onOpen }) {
  const people = item.coordinating && !item.seats.length ? item.heads : item.seats
  return (
    <li id={`comision-${item.id}`} className={`nt-c go-com ${item.coordinating ? 'go-com--wide' : ''}`}>
      <h3>
        <span aria-hidden="true">{item.number}</span>
        {item.name}
      </h3>
      {item.coordinating && !item.seats.length && people.length ? <p className="tu-sum tu-sum--all">La forman quienes presiden las demás comisiones.</p> : null}
      <div className="go-seats">
        {people.map((seat) => (
          <Seat key={seat.label + seat.name} seat={seat} person={personOf(seat.personId)} onOpen={onOpen} />
        ))}
      </div>
    </li>
  )
}

function FunctionStep({ item, open }) {
  return (
    <details id={`funcion-${item.id}`} className="nt-c ar-step" open={open}>
      <summary>
        {item.title}
        <ChevronDown size={22} aria-hidden="true" />
      </summary>
      <div className="go-fn">
        {(item.paragraphs || []).map((text, i) => (
          <p key={i}>
            <Rich>{text}</Rich>
          </p>
        ))}
        {item.subsections.length ? (
          <div className="go-fn__parts" data-count={item.subsections.length}>
            {item.subsections.map((part) => (
              <section key={part.id}>
                {part.title ? <h3>{part.title}</h3> : null}
                {(part.paragraphs || []).map((text, i) => (
                  <p key={i}>
                    <Rich>{text}</Rich>
                  </p>
                ))}
                {part.listGroups.map((group) => (
                  <div key={group.id}>
                    {group.title ? <h4>{group.title}</h4> : null}
                    <ul>
                      {(group.items || []).map((text, i) => (
                        <li key={i}>
                          <Rich>{text}</Rich>
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
                {part.examples?.items?.length ? (
                  <div className="go-fn__eg">
                    <h4>{part.examples.title || 'Ejemplos'}</h4>
                    <ul>
                      {part.examples.items.map((text, i) => (
                        <li key={i}>
                          <Rich>{text}</Rich>
                        </li>
                      ))}
                    </ul>
                  </div>
                ) : null}
              </section>
            ))}
          </div>
        ) : null}
      </div>
    </details>
  )
}

function Concejo({ data }) {
  const { about, people, commissions, functions, info } = data
  const { hash } = useLocation()
  const [openId, setOpenId] = useState('')
  const personOf = (id) => people.find((person) => person.id === id)
  const jumps = [
    people.length ? ['concejales', 'Concejales'] : null,
    commissions.items.length ? ['comisiones-trabajo', 'Comisiones'] : null,
    functions.items.length ? ['funciones-principales', 'Funciones'] : null,
  ].filter(Boolean)

  useEffect(() => {
    if (hash) document.getElementById(hash.slice(1))?.scrollIntoView({ behavior: 'instant', block: 'start' })
  }, [hash])

  return (
    <>
      <PersonDialog person={personOf(openId)} onClose={() => setOpenId('')} />
      {jumps.length ? (
        <nav className="tu-jumps go-jumps" aria-label="En esta página">
          {jumps.map(([id, label]) => (
            <a key={id} href={`#${id}`} className="nt-chip">
              {label} <NewsIcon name="down" size={14} />
            </a>
          ))}
        </nav>
      ) : null}
      <div className="ob-detail ar-detail--text">
        {info.ways.length || info.note ? (
          <aside id="contacto-concejo" className="ob-side" aria-label="Sesiones y contacto">
            <section className="nt-c ob-info">
              <h2>{info.title}</h2>
              {info.intro ? <p className="go-note">{info.intro}</p> : null}
              <ContactWays items={info.ways} />
              {info.note ? <p className="go-note">{info.note}</p> : null}
            </section>
          </aside>
        ) : null}
        <div className="ob-body">
          {about.paragraphs.length ? (
            <section id="intro-concejo" aria-labelledby="go-que">
              <h2 id="go-que">{about.title}</h2>
              {about.paragraphs.map((text, i) => (
                <p key={i} className="ob-text go-par">
                  <Rich>{text}</Rich>
                </p>
              ))}
            </section>
          ) : null}
        </div>
      </div>
      {people.length ? (
        <GovSection id="concejales" title="Quiénes lo integran">
          <ul className="go-people">
            {people.map((person) => (
              <PersonCard key={person.id} person={person} onOpen={setOpenId} />
            ))}
          </ul>
        </GovSection>
      ) : null}
      {commissions.items.length ? (
        <GovSection id="comisiones-trabajo" title={commissions.title} intro={commissions.intro}>
          <ul className="go-coms">
            {commissions.items.map((item) => (
              <Commission key={item.id} item={item} personOf={personOf} onOpen={setOpenId} />
            ))}
          </ul>
        </GovSection>
      ) : null}
      {functions.items.length ? (
        <GovSection id="funciones-principales" title={functions.title}>
          <div className="ar-steps">
            {functions.items.map((item, i) => (
              <FunctionStep key={item.id} item={item} open={i === 0} />
            ))}
          </div>
        </GovSection>
      ) : null}
    </>
  )
}

export function ConcejoDeliberante() {
  return <GovernmentPage page="concejo">{(data) => <Concejo data={data} />}</GovernmentPage>
}
