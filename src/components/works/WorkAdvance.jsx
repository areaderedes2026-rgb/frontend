import { WORK_STAGES, workProgress } from '../../data/worksCatalog.js'
import { useCountUp } from '../../hooks/useCountUp.js'

function Percent({ work, value: goal }) {
  const { ref, value } = useCountUp(goal, { duration: 900 })
  return (
    <div ref={ref} className="ob-bar" data-status={work.status}>
      <p>
        <span>Avance</span> <b>{value}%</b>
      </p>
      <div role="progressbar" aria-valuemin={0} aria-valuemax={100} aria-valuenow={goal} aria-label={`Avance de ${work.title}`}>
        <i style={{ scale: `${value / 100} 1` }} />
      </div>
    </div>
  )
}

/** Las cuatro etapas de una obra, con la actual marcada. `full` les pone nombre a todas. */
export function WorkStages({ status, full = false }) {
  const at = WORK_STAGES.findIndex((stage) => stage.id === status)
  const paused = at < 0
  const last = at === WORK_STAGES.length - 1
  const summary = paused ? 'En pausa por ahora' : last ? 'Obra terminada' : `Etapa ${at + 1} de ${WORK_STAGES.length}`
  return (
    <div className={`ob-stages ${full ? 'ob-stages--full' : ''}`} data-status={status}>
      {full && !paused ? null : (
        <p>
          <b>{summary}</b>
          {!paused && !last ? <span>Sigue: {WORK_STAGES[at + 1].label.toLowerCase()}</span> : null}
        </p>
      )}
      <ol aria-label="Etapas de la obra">
        {WORK_STAGES.map((stage, i) => (
          <li key={stage.id} data-on={i <= at || undefined} aria-current={i === at ? 'step' : undefined} style={{ '--i': i }}>
            <span className={full ? '' : 'sr-only'}>{stage.label}</span>
          </li>
        ))}
      </ol>
    </div>
  )
}

/** Con porcentaje cargado se ve la barra; si no, en qué etapa está. */
export function WorkAdvance({ work }) {
  const value = workProgress(work)
  return value === null || work.status === 'finalizada' ? <WorkStages status={work.status} /> : <Percent work={work} value={value} />
}
