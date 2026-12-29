import { useId, useState } from 'react'
import { forgetCivic } from '../../hooks/useCivic.js'
import { voteCivicPoll } from '../../services/civicService.js'
import { getPollVote, setPollVote } from '../../utils/civicStorage.js'
import { pollCloses } from '../../utils/civicText.js'

const plural = (n) => `${n} ${n === 1 ? 'voto' : 'votos'}`

function Results({ poll, votedId }) {
  const most = Math.max(...poll.options.map((option) => option.votes))
  return (
    <ul className="cv-bars">
      {poll.options.map((option) => (
        <li key={option.id} data-top={(most > 0 && option.votes === most) || undefined}>
          <i style={{ width: `${option.percent}%` }} />
          <span>
            {option.label}
            {option.id === votedId ? <small>Tu voto</small> : null}
          </span>
          <b>{option.percent}%</b>
        </li>
      ))}
    </ul>
  )
}

export function PollCard({ poll: initial }) {
  const [choice, setChoice] = useState('')
  const [voted, setVoted] = useState(null)
  const [sending, setSending] = useState(false)
  const [error, setError] = useState('')
  const titleId = useId()
  const poll = voted || initial
  const votedId = poll.votedOptionId || getPollVote(poll.id)
  const canVote = poll.live && !votedId

  async function vote(event) {
    event.preventDefault()
    if (sending) return
    if (!choice) {
      setError('Elegí una opción para votar.')
      return
    }
    setSending(true)
    setError('')
    try {
      const updated = await voteCivicPoll(poll.id, choice)
      // Recién ahora: si el envío falla, se tiene que poder votar de nuevo.
      setPollVote(poll.id, updated.votedOptionId || choice)
      forgetCivic()
      setVoted(updated)
    } catch (e) {
      setError(e.message)
    }
    setSending(false)
  }

  return (
    <article className="nt-c cv-card cv-poll" aria-labelledby={titleId}>
      <p className="cv-kicker">{poll.closed ? 'Encuesta cerrada' : 'Encuesta abierta'}</p>
      <h3 id={titleId}>{poll.question}</h3>
      {canVote ? (
        <form onSubmit={vote}>
          <div className="cv-options" role="radiogroup" aria-labelledby={titleId}>
            {poll.options.map((option) => (
              <label key={option.id}>
                <input
                  type="radio"
                  name={`encuesta-${poll.id}`}
                  checked={choice === option.id}
                  onChange={() => {
                    setChoice(option.id)
                    setError('')
                  }}
                />
                {option.label}
              </label>
            ))}
          </div>
          {error ? (
            <p className="cv-error" role="alert">
              {error}
            </p>
          ) : null}
          <div className="cv-poll__foot">
            <p>{pollCloses(poll)}</p>
            <button type="submit" className="nt-btn nt-btn--ink" disabled={sending}>
              {sending ? 'Enviando…' : 'Votar'}
            </button>
          </div>
        </form>
      ) : (
        <div role="status">
          {poll.showResults ? <Results poll={poll} votedId={votedId} /> : <p className="cv-thanks">Gracias por votar. Los resultados se van a ver cuando cierre la encuesta.</p>}
          <p className="cv-poll__note">{[poll.showResults ? plural(poll.totalVotes) : '', pollCloses(poll)].filter(Boolean).join(' · ')}</p>
        </div>
      )}
      <p className="cv-poll__note">Es una encuesta de opinión: ayuda a decidir, pero no obliga.</p>
    </article>
  )
}
