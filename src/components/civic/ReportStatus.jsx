import { reportStatusLabel } from '../../data/civicCatalog.js'

export function ReportStatus({ status }) {
  return (
    <span className="cv-st" data-status={status}>
      {reportStatusLabel(status)}
    </span>
  )
}
