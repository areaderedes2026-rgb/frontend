import { useCallback, useEffect, useRef } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { ExternalLink } from 'lucide-react'
import { Notice } from './news/Notice.jsx'
import './news/newsAdmin.css'

/** Marco común de un módulo. `tabs`: [ruta, nombre]; sin pestañas, no se dibujan. */
export function SectionAdminPage({ title, tabs = [], siteHref, loading, error, onRetry, toast, onToastEnd, action, children }) {
  const { pathname } = useLocation()
  const nav = useRef(null)
  // En celular las pestañas se deslizan: la actual tiene que quedar a la vista.
  useEffect(() => {
    const tab = nav.current?.querySelector('[aria-current]')
    if (tab) nav.current.scrollLeft = tab.offsetLeft - (nav.current.clientWidth - tab.offsetWidth) / 2
  }, [pathname])
  const dismiss = useCallback(() => onToastEnd(null), [onToastEnd])
  return (
    <div className="na">
      {toast ? <Notice variant={toast.variant} message={toast.message} onDismiss={dismiss} /> : null}
      <header className="na-head">
        <h1>{title}</h1>
        <div className="na-head__actions">
          {siteHref ? (
            <a href={siteHref} target="_blank" rel="noreferrer" className="na-btn na-only-d">
              <ExternalLink size={17} aria-hidden /> Ver en el sitio
            </a>
          ) : null}
          {action}
        </div>
      </header>
      {tabs.length ? (
        <nav ref={nav} className="na-tabs" aria-label={`Secciones de ${title}`}>
          {tabs.map(([to, label]) => (
            <Link key={to} to={to} aria-current={pathname === to ? 'page' : undefined}>
              {label}
            </Link>
          ))}
        </nav>
      ) : null}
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
