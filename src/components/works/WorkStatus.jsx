import { workStatusLabel } from '../../data/worksCatalog.js'

export function WorkStatus({ status, className = '' }) {
  return (
    <span className={`ob-st ${className}`} data-status={status}>
      {workStatusLabel(status)}
    </span>
  )
}
