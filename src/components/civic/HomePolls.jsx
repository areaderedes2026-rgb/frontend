import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useCivic } from '../../hooks/useCivic.js'
import { ROUTES } from '../../utils/constants.js'
import { NewsIcon } from '../news/NewsIcon.jsx'
import { PollCard } from './PollCard.jsx'

/** Encuestas del inicio: las abiertas, de a una. Si no hay, el resultado de la última que cerró. */
export function HomePolls() {
  const { data, loading, failed, retry } = useCivic('encuestas')
  const [index, setIndex] = useState(0)

  if (loading) return <div className="cv-card nt-sk cv-hp__wait" role="status" aria-label="Cargando encuestas" />
  if (failed) {
    return (
      <div className="nt-c cv-card cv-hp cv-hp--none" role="alert">
        <h3>No pudimos cargar las encuestas</h3>
        <p>Revisá tu conexión y probá de nuevo.</p>
        <button type="button" className="nt-btn nt-btn--ink" onClick={retry}>
          Reintentar
        </button>
      </div>
    )
  }

  const polls = data.live.length ? data.live : data.closed.slice(0, 1)
  if (!polls.length) {
    return (
      <article className="nt-c cv-card cv-hp cv-hp--none">
        <span className="cv-hp__art" aria-hidden="true">
          <i />
          <i />
          <i />
        </span>
        <h3>Encuestas</h3>
        <p>Ahora no hay ninguna abierta. Cuando publiquemos una, vas a poder votar acá.</p>
      </article>
    )
  }

  const current = Math.min(index, polls.length - 1)
  const move = (step) => setIndex((current + step + polls.length) % polls.length)
  const more = data.live.length + data.closed.length > 1

  return (
    <div className="nt-c cv-card cv-hp" data-many={polls.length > 1 || undefined}>
      {polls.length > 1 ? (
        <div className="cv-hp__nav" role="group" aria-label="Cambiar de encuesta">
          <button type="button" aria-label="Encuesta anterior" onClick={() => move(-1)}>
            <NewsIcon name="left" size={20} />
          </button>
          <span role="status">
            {current + 1} de {polls.length}
          </span>
          <button type="button" aria-label="Encuesta siguiente" onClick={() => move(1)}>
            <NewsIcon name="arrow" size={20} />
          </button>
        </div>
      ) : null}
      {/* Quedan todas montadas: al ir y volver se conserva lo elegido y lo votado. */}
      <div className="cv-hp__stack">
        {polls.map((poll, i) => (
          <div key={poll.id} data-on={i === current || undefined} inert={i !== current}>
            <PollCard poll={poll} />
          </div>
        ))}
      </div>
      {more ? (
        <div className="cv-hp__foot">
          <Link to={`${ROUTES.participa}#encuestas`} className="cv-link">
            Ver todas las encuestas
          </Link>
        </div>
      ) : null}
    </div>
  )
}
