import { Link } from 'react-router-dom'
import { useTourism } from '../../hooks/useTourism.js'
import { ROUTES } from '../../utils/constants.js'
import { SectionHeader } from '../city/SectionHeader.jsx'
import { RevealOnScroll } from '../home/RevealOnScroll.jsx'
import { Container } from '../ui/Container.jsx'
import { KindCard } from './KindCard.jsx'
import { TourismMedia } from './TourismMedia.jsx'
import '../news/noticias.css'
import './turismo.css'

const MAX_PLACES = 3

function PlaceTile({ place, big }) {
  return (
    <article className="nt-ov tu-tile" data-big={big || undefined}>
      <Link to={ROUTES.tourismPlaceDetail(place.slug)} className="nt-ov__link">
        <TourismMedia imageUrl={place.imageUrl} sizes={big ? '(min-width: 1024px) 560px, 92vw' : '(min-width: 1024px) 420px, 46vw'} />
        <div className="nt-ov__b">
          {place.category ? <p className="tu-tile__type">{place.category}</p> : null}
          <h3>{place.name}</h3>
          {place.shortDescription ? <p className="nt-ov__sum">{place.shortDescription}</p> : null}
        </div>
      </Link>
    </article>
  )
}

export function HomeTourismSection() {
  const { data, loading, failed, retry } = useTourism('atractivos')
  // Los que tienen foto van antes: acá la foto es lo que invita.
  const places = [...(data || [])].sort((a, b) => Boolean(b.imageUrl) - Boolean(a.imageUrl)).slice(0, MAX_PLACES)
  const count = loading ? MAX_PLACES : places.length

  return (
    <section id="descubri" className="city-section" aria-labelledby="titulo-descubri">
      <Container>
        <SectionHeader
          titleId="titulo-descubri"
          title="Descubrí"
          highlight="Trancas."
          showActionOnMobile={false}
          action={
            <Link to={ROUTES.turismo} className="inline-flex h-11 min-h-11 items-center rounded-full bg-city-ink px-5 text-sm font-semibold text-white">
              Guía turística
            </Link>
          }
        />
        <RevealOnScroll>
          <div className="nt nt-home">
            <div className={`tu-bento tu-bento--${count}`} aria-busy={loading || undefined}>
              {loading
                ? [0, 1, 2].map((i) => <div key={i} className="nt-ov tu-tile nt-sk" data-big={!i || undefined} aria-hidden="true" />)
                : places.map((place, i) => <PlaceTile key={place.id} place={place} big={!i} />)}
              {failed ? (
                <div className="nt-home__msg tu-bento__msg" role="alert">
                  <div>
                    <h3>No pudimos cargar los lugares para visitar</h3>
                    <p>Revisá tu conexión y volvé a intentar.</p>
                  </div>
                  <button type="button" className="nt-btn nt-btn--ink" onClick={retry}>
                    Reintentar
                  </button>
                </div>
              ) : null}
              <KindCard kind="gastronomia" />
              <KindCard kind="hospedajes" />
            </div>
            <Link to={ROUTES.turismo} className="nt-btn nt-btn--ink tu-home__all">
              Guía turística
            </Link>
          </div>
        </RevealOnScroll>
      </Container>
    </section>
  )
}
