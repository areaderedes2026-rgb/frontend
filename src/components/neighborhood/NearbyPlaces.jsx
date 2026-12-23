import { Link } from 'react-router-dom'
import { formatNear, isPlaceOpen } from '../../data/neighborhoodsContent.js'
import { ROUTES } from '../../utils/constants.js'
import { NewsIcon } from '../news/NewsIcon.jsx'
import { placeTone } from './placeTones.js'

/** Más allá de esto, lo cargado en el mapa ya no es del barrio. */
const FAR_KM = 5

export function NearbyPlaces({ state, name, shown, categories, category, onCategory, onActive, onRetry }) {
  if (state === 'loading') {
    return (
      <div className="tb-near" aria-busy="true" aria-label="Cargando lugares cercanos">
        <span className="nt-sk tb-sk" style={{ width: '70%' }} />
        {[0, 1, 2, 3, 4].map((i) => (
          <span key={i} className="nt-sk tb-sk tb-sk--row" />
        ))}
      </div>
    )
  }
  if (state === 'error') {
    return (
      <div className="tb-near tb-near--msg">
        <h3>No pudimos cargar los lugares</h3>
        <p>Revisá tu conexión y volvé a intentar.</p>
        <button type="button" className="nt-btn nt-btn--ink" onClick={onRetry}>
          Reintentar
        </button>
      </div>
    )
  }

  const far = shown[0]?.km > FAR_KM
  return (
    <div className="tb-near">
      <h3>Lo más cerca {name ? `de ${name}` : 'del centro'}</h3>
      {far ? <p className="tb-hint">Todavía no hay lugares cargados en {name}. Estos son los más próximos.</p> : null}
      <div className="tb-cats" role="group" aria-label="Tipo de lugar">
        <button type="button" className="nt-chip" aria-pressed={!category} onClick={() => onCategory('')}>
          Lo esencial
        </button>
        {categories.map((c) => (
          <button key={c.slug} type="button" className="nt-chip" aria-pressed={category === c.slug} onClick={() => onCategory(c.slug)}>
            {c.name}
          </button>
        ))}
      </div>
      <ol className="tb-list" key={`${name}-${category}`}>
        {shown.map((place, i) => {
          const open = place.hours ? isPlaceOpen(place.hours) : null
          return (
            <li key={place.slug} style={{ '--i': i, '--tone': placeTone(place.categorySlug) }}>
              <Link
                to={`${ROUTES.map}?lugar=${encodeURIComponent(place.slug)}`}
                onMouseEnter={() => onActive(place.slug)}
                onMouseLeave={() => onActive('')}
                onFocus={() => onActive(place.slug)}
                onBlur={() => onActive('')}
              >
                <span className="tb-num" aria-hidden="true">
                  {i + 1}
                </span>
                <span className="tb-place">
                  <b>{place.name}</b>
                  <small>
                    {categories.find((c) => c.slug === place.categorySlug)?.name}
                    {open == null ? null : <em data-open={open}>{open ? 'Abierto' : 'Cerrado'}</em>}
                  </small>
                </span>
                <span className="tb-dist">{formatNear(place.km)}</span>
              </Link>
            </li>
          )
        })}
      </ol>
      <p className="tb-foot">
        <span>Distancias aproximadas, en línea recta.</span>
        <Link to={ROUTES.map}>
          Ver el mapa <NewsIcon name="arrow" size={16} />
        </Link>
      </p>
    </div>
  )
}
