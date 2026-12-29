import { Link } from 'react-router-dom'
import { useLoaded } from '../../../hooks/useLoaded.js'
import '../news/newsAdmin.css'

/** Espera los datos antes de mostrar el formulario. `loader` tiene que ser estable. */
export function EditorGate({ loader, back, backLabel, children }) {
  const { data, loading, error } = useLoaded(loader)
  if (loading) {
    return (
      <div className="na" aria-busy="true" aria-label="Cargando">
        <div className="na-skel" style={{ height: 52 }} />
        <div className="na-editor">
          <div className="na-skel" style={{ height: 620 }} />
          <div className="na-skel" style={{ height: 420 }} />
        </div>
      </div>
    )
  }
  if (error) {
    return (
      <div className="na na-card na-empty">
        <h1>No se pudo abrir</h1>
        <p>{error}</p>
        <Link to={back} className="na-btn na-btn--ink">
          {backLabel}
        </Link>
      </div>
    )
  }
  return children(data)
}
