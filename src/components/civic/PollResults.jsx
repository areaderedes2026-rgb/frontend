import { useEffect, useState } from 'react'

function useCountUp(target, run) {
  const [n, setN] = useState(0)
  useEffect(() => {
    if (!run) {
      setN(target)
      return undefined
    }
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (reduce) {
      setN(target)
      return undefined
    }
    let raf
    const start = performance.now()
    const tick = (now) => {
      const t = Math.min(1, (now - start) / 900)
      setN(Math.round(target * t))
      if (t < 1) raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [target, run])
  return n
}

function Bar({ option, max, votedId, animate }) {
  const pct = useCountUp(option.percent || 0, animate)
  const selected = String(option.id) === String(votedId)
  const winning = max > 0 && option.votes === max
  return (
    <li
      className={`relative overflow-hidden rounded-2xl border px-4 py-[13px] min-[768px]:h-[54px] min-[768px]:py-0 ${
        winning ? 'border-city-blue' : 'border-city-border'
      } ${selected ? 'bg-sky-50' : 'bg-white'}`}
    >
      <span
        className="civic-poll-bar pointer-events-none absolute inset-y-0 left-0 bg-sky-100"
        style={{ width: `${pct}%` }}
      />
      <div className="relative flex h-full min-h-[50px] items-center justify-between gap-3 min-[768px]:min-h-0">
        <span className="text-[14px] font-semibold text-city-ink">
          {option.label}
          {selected ? <span className="ml-2 text-[11px] font-bold uppercase tracking-wide text-city-blue">Tu voto</span> : null}
        </span>
        <span className="tabular-nums text-[14px] font-bold text-city-ink">{pct}%</span>
      </div>
    </li>
  )
}

export function PollResults({ poll, votedId, animate = true }) {
  const max = Math.max(0, ...(poll.options || []).map((o) => Number(o.votes) || 0))
  return (
    <div aria-live="polite">
      <ul className="space-y-2.5">
        {(poll.options || []).map((o) => (
          <Bar key={o.id} option={o} max={max} votedId={votedId} animate={animate} />
        ))}
      </ul>
      <p className="mt-3 text-[13px] text-city-muted">{poll.totalVotes || 0} votos · Encuesta de opinión, no vinculante.</p>
    </div>
  )
}
