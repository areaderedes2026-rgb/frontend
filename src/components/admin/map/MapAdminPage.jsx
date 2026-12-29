import { useCallback } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { ExternalLink } from 'lucide-react'
import { ROUTES } from '../../../utils/constants.js'
import { Notice } from '../news/Notice.jsx'
import '../news/newsAdmin.css'
import './mapAdmin.css'

const TABS = [
  [ROUTES.adminMap, 'Lugares'],
  [ROUTES.adminMapLayers, 'Capas'],
]

/** Marco común de las pestañas del mapa. */
export function MapAdminPage({ loading, error, onRetry, toast, onToastEnd, action, children }) {
  const { pathname } = useLocation()
  const dismiss = useCallback(() => onToastEnd(null), [onToastEnd])
  return (
    <div className="na">
      {toast ? <Notice variant={toast.variant} message={toast.message} onDismiss={dismiss} /> : null}
      <header className="na-head">
        <h1>Mapa</h1>
        <div className="na-head__actions">
          <a href={ROUTES.map} target="_blank" rel="noreferrer" className="na-btn na-only-d">
            <ExternalLink size={17} aria-hidden /> Ver en el sitio
          </a>
          {action}
        </div>
      </header>
      <nav className="na-tabs" aria-label="Secciones del mapa">
        {TABS.map(([to, label]) => (
          <Link key={to} to={to} aria-current={pathname === to ? 'page' : undefined}>
            {label}
          </Link>
        ))}
      </nav>
      {error ? (
        <div className="na-card na-empty" role="alert">
          <h2>No se pudo cargar</h2>
          <p>{error}</p>
          <button type="button" className="na-btn na-btn--ink" onClick={onRetry}>
            Reintentar
          </button>
        </div>
      ) : loading ? (
        <div className="na-skel" style={{ height: 420 }} aria-busy="true" aria-label="Cargando" />
      ) : (
        children
      )}
    </div>
  )
}
