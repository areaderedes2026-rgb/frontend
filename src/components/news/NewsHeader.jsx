import { Link } from 'react-router-dom'
import { NewsIcon } from './NewsIcon.jsx'
import { NewsSearch } from './NewsSearch.jsx'

export function NewsHeader({ query, onSearch, whatsappUrl }) {
  return (
    <header className="nt-head">
      <div>
        <nav aria-label="Migas de pan" className="nt-crumb">
          <Link to="/">Inicio</Link>
          <span aria-hidden="true">/</span>
          <b aria-current="page">Noticias</b>
        </nav>
        <h1>
          Noticias de <span>Trancas.</span>
        </h1>
        <p>Todo lo que pasa en el municipio: obras, salud, educación, cultura y la vida de cada barrio.</p>
      </div>
      <div>
        <NewsSearch value={query} onSearch={onSearch} />
        {whatsappUrl ? (
          <a className="nt-wa-link" href={whatsappUrl} target="_blank" rel="noreferrer">
            <NewsIcon name="whatsapp" size={16} />
            <span>
              Recibí las noticias en tu celular · <b>Canal de WhatsApp</b>
            </span>
          </a>
        ) : null}
      </div>
    </header>
  )
}
