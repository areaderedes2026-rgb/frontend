import { useCallback, useEffect, useRef } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { ROUTES } from '../../../utils/constants.js'
import { Notice } from './Notice.jsx'
import './newsAdmin.css'

const TABS = [
  [ROUTES.adminNews, 'Notas'],
  [ROUTES.adminNewsStories, 'Historias'],
  [ROUTES.adminNewsCategories, 'Categorías y temas'],
  [ROUTES.adminNewsStats, 'Estadísticas'],
  [ROUTES.adminNewsSettings, 'Configuración'],
]

/** Marco común de las cinco pestañas. `toast` es `{ variant, message }` y `onToastEnd`, su setter. */
export function NewsAdminPage({ loading, error, toast, onToastEnd, children }) {
  const { pathname } = useLocation()
  const tabs = useRef(null)
  // En celular las pestañas se deslizan: la actual tiene que quedar a la vista.
  useEffect(() => {
    const nav = tabs.current
    const tab = nav.querySelector('[aria-current]')
    if (tab) nav.scrollLeft = tab.offsetLeft - (nav.clientWidth - tab.offsetWidth) / 2
  }, [pathname])
  const dismiss = useCallback(() => onToastEnd(null), [onToastEnd])
  return (
    <div className="na">
      {toast ? <Notice variant={toast.variant} message={toast.message} onDismiss={dismiss} /> : null}
      <header className="na-head">
        <h1>Noticias</h1>
        <Link to={ROUTES.adminNewsCreate} className="na-btn na-btn--ink">
          Nueva nota
        </Link>
      </header>
      <nav ref={tabs} className="na-tabs" aria-label="Secciones de Noticias">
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
        </div>
      ) : loading ? (
        <div className="na-skel" style={{ height: 420 }} aria-busy="true" aria-label="Cargando" />
      ) : (
        children
      )}
    </div>
  )
}
