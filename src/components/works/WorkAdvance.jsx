import { workProgress } from '../../data/worksCatalog.js'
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

/** La barra con el porcentaje. Sin porcentaje cargado, o con la obra terminada, no se muestra nada. */
export function WorkAdvance({ work }) {
  const value = workProgress(work)
  return value === null || work.status === 'finalizada' ? null : <Percent work={work} value={value} />
}
