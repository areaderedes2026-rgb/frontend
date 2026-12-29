import { CategoryIcon } from './CategoryIcon.jsx'

const SKELETON = [0, 1, 2, 3]

/** Botones con los tipos de reporte. `value` marca el elegido; sin él, cada botón abre el formulario. */
export function ReportTypes({ civic, max, value, onChoose }) {
  if (civic.failed) {
    return (
      <div className="cv-msg" role="alert">
        <p>No pudimos cargar los tipos de reporte. Revisá tu conexión.</p>
        <button type="button" className="nt-btn nt-btn--ink" onClick={civic.retry}>
          Reintentar
        </button>
      </div>
    )
  }
  if (civic.loading) {
    return (
      <div className="cv-types" aria-hidden="true">
        {SKELETON.map((i) => (
          <span key={i} className="cv-type nt-sk" />
        ))}
      </div>
    )
  }
  return (
    <ul className="cv-types">
      {civic.data.categories.slice(0, max).map((type) => (
        <li key={type.slug}>
          <button type="button" className="cv-type" aria-pressed={value === undefined ? undefined : value === type.slug} onClick={() => onChoose(type.slug)}>
            <span className="cv-type__ico">
              <CategoryIcon name={type.icon} />
            </span>
            {type.name}
          </button>
        </li>
      ))}
    </ul>
  )
}
