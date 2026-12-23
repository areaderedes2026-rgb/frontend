import { Link } from 'react-router-dom'
import { WEEKDAYS, currentAlerts, formatWasteDays, nextPickup } from '../../data/neighborhoodsContent.js'
import { workMetaDate, workStatusLabel } from '../../data/worksCatalog.js'
import { ROUTES } from '../../utils/constants.js'
import { IconBolt, IconCone, IconTruck } from '../city/cityIcons.jsx'
import { NewsIcon } from '../news/NewsIcon.jsx'

export function AlertCard({ alert }) {
  return (
    <article className="tb-card tb-card--alert" data-state={alert.state}>
      <header>
        <span className="tb-ico">
          <IconBolt />
        </span>
        <span className="tb-badge">{alert.state === 'scheduled' ? 'Programado' : 'Aviso vigente'}</span>
      </header>
      <h3>{alert.title}</h3>
      {alert.when ? <p className="tb-when">{alert.when}</p> : null}
      {alert.detail ? <p>{alert.detail}</p> : null}
    </article>
  )
}

export function WasteCard({ waste }) {
  const next = nextPickup(waste)
  if (!next) return null
  return (
    <article className="tb-card tb-card--waste">
      <header>
        <span className="tb-ico">
          <IconTruck className="h-5 w-5" />
        </span>
        <span className="tb-badge">Recolección</span>
      </header>
      <h3>{next.label}</h3>
      <ul className="tb-week" aria-label={`Pasa ${formatWasteDays(waste.days)}`}>
        {WEEKDAYS.map((d) => (
          <li key={d.value} aria-hidden="true" data-on={waste.days.includes(d.value) || undefined} data-next={d.value === next.day || undefined}>
            {d.label.charAt(0).toUpperCase()}
          </li>
        ))}
      </ul>
      {waste.note ? <p>{waste.note}</p> : null}
    </article>
  )
}

function WorkTile({ work }) {
  const progress = work.progress == null || work.progress === '' ? null : Number(work.progress)
  return (
    <article className="tb-card tb-card--work">
      <header>
        <span className="tb-ico">
          <IconCone />
        </span>
        <span className="tb-badge">{workStatusLabel(work.status)}</span>
      </header>
      <h3>
        <Link to={ROUTES.workDetail(work.slug)} className="tb-stretch">
          {work.title}
        </Link>
      </h3>
      {progress == null ? null : (
        <p className="tb-progress">
          <span style={{ '--p': `${progress}%` }} /> {progress}% de avance
        </p>
      )}
      {workMetaDate(work) ? <p>{workMetaDate(work)}</p> : null}
    </article>
  )
}

/** Lo propio del barrio elegido. Lo que no está cargado no aparece. */
export function NeighborhoodCards({ hood, works, event }) {
  const alerts = currentAlerts(hood.alerts).slice(0, 3)
  return (
    <div className="tb-cards">
      {alerts.map((alert) => (
        <AlertCard key={alert.id} alert={alert} />
      ))}
      <WasteCard waste={hood.waste} />
      {works.map((work) => (
        <WorkTile key={work.id} work={work} />
      ))}
      {event}
      <Link to="/?reporte=1" className="tb-report">
        <span>
          <b>¿Viste algo para arreglar en {hood.name}?</b>
          <small>Marcá el lugar, sumá una foto y seguí cómo se resuelve.</small>
        </span>
        <span className="tb-report__go">
          Reportar <NewsIcon name="arrow" size={17} />
        </span>
      </Link>
    </div>
  )
}
