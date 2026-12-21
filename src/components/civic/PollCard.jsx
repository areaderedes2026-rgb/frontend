import { useMemo, useState } from 'react'
import { getPollVote } from '../../utils/civicStorage.js'
import { voteCivicPoll } from '../../services/civicService.js'
import { PollResults } from './PollResults.jsx'

function formatClose(value) {
  if (!value) return ''
  const d = new Date(value)
  if (Number.isNaN(d.getTime())) return ''
  return d.toLocaleDateString('es-AR', { day: '2-digit', month: '2-digit' })
}

export function PollCard({ poll, compact = false }) {
  const [selected, setSelected] = useState('')
  const [current, setCurrent] = useState(poll)
  const [votedId, setVotedId] = useState(() => (poll ? getPollVote(poll.id) : ''))
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  const showResults = Boolean(votedId) || current?.showResults || current?.closed
  const titleClass = compact
    ? 'font-display text-[23px] font-bold leading-tight text-city-ink min-[768px]:text-[30px]'
    : 'font-display text-[23px] font-bold leading-tight text-city-ink min-[1200px]:text-[30px]'

  const options = useMemo(() => current?.options || [], [current])

  if (!current) {
    return (
      <article className="rounded-[24px] bg-white p-6 min-[1200px]:rounded-[28px] min-[1200px]:p-[34px]">
        <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-city-muted">Encuestas</p>
        <h3 className={titleClass}>Próximamente nuevas encuestas</h3>
        <p className="mt-2 text-[15px] text-city-muted">Cuando el municipio abra una consulta, vas a poder opinar acá.</p>
      </article>
    )
  }

  async function onVote() {
    if (!selected) {
      setError('Elegí una opción para votar.')
      return
    }
    setBusy(true)
    setError('')
    try {
      const res = await voteCivicPoll(current.id, selected)
      setVotedId(selected)
      if (res.poll) setCurrent(res.poll)
    } catch (e) {
      setError(e.message || 'No se pudo votar.')
    } finally {
      setBusy(false)
    }
  }

  return (
    <article className="rounded-[24px] bg-white p-6 min-[1200px]:rounded-[28px] min-[1200px]:p-[34px]">
      <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-city-blue">
        {current.live ? 'Encuesta abierta' : 'Encuesta'}
      </p>
      <h3 className={`mt-2 ${titleClass}`}>{current.question}</h3>

      {showResults ? (
        <div className="mt-5">
          <PollResults poll={current} votedId={votedId} animate />
        </div>
      ) : (
        <div className="mt-5" role="radiogroup" aria-label="Opciones de la encuesta">
          <ul className="space-y-2.5">
            {options.map((o) => {
              const on = selected === o.id
              return (
                <li key={o.id}>
                  <label
                    className={`flex min-h-[50px] cursor-pointer items-center rounded-2xl border px-4 min-[768px]:h-[54px] min-[768px]:min-h-0 ${
                      on ? 'border-city-blue bg-sky-50' : 'border-city-border bg-white'
                    }`}
                  >
                    <input
                      type="radio"
                      name={`poll-${current.id}`}
                      className="sr-only"
                      checked={on}
                      onChange={() => setSelected(o.id)}
                    />
                    <span className="text-[14px] font-semibold text-city-ink">{o.label}</span>
                  </label>
                </li>
              )
            })}
          </ul>
          {error ? <p className="mt-2 text-sm text-red-700">{error}</p> : null}
          <div className="mt-5 flex items-center justify-between gap-3">
            <p className="text-[13px] text-city-muted">Cierra el {formatClose(current.closesAt)}</p>
            <button
              type="button"
              onClick={() => void onVote()}
              disabled={busy}
              className="inline-flex min-h-11 items-center rounded-full bg-city-blue px-5 text-sm font-bold text-white disabled:opacity-60"
            >
              {busy ? 'Enviando…' : 'Votar'}
            </button>
          </div>
          <p className="mt-3 text-[12px] text-city-muted">Encuesta de opinión, no vinculante.</p>
        </div>
      )}
    </article>
  )
}
