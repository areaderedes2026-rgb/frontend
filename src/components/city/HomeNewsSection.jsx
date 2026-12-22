import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useNewsFeed, useNewsOverview, useNewsStories } from '../../hooks/useNewsFeed.js'
import { ROUTES } from '../../utils/constants.js'
import { newsListPath } from '../../utils/newsUrls.js'
import { NewsCard, NewsOverlayCard } from '../news/NewsCard.jsx'
import { NewsIcon } from '../news/NewsIcon.jsx'
import { CardsSkeleton, FeaturedSkeleton, StoriesSkeleton } from '../news/NewsSkeletons.jsx'
import { Container } from '../ui/Container.jsx'
import { NewsStories } from './NewsStories.jsx'
import { SectionHeader } from './SectionHeader.jsx'

const MAX_CHIPS = 7
const CARDS = 4

/** Tres notas arriba y hasta cuatro abajo; con menos de tres van todas como tarjetas. */
function arrange(featured, items) {
  const top = featured.length >= 3 ? featured.slice(0, 3) : items.length >= 3 ? items.slice(0, 3) : []
  const used = new Set(top.map((n) => n.id))
  return { top, cards: items.filter((n) => !used.has(n.id)).slice(0, CARDS) }
}

export function HomeNewsSection() {
  const [cat, setCat] = useState('')
  const [view, setView] = useState(null)
  const { overview } = useNewsOverview()
  const stories = useNewsStories()
  const feed = useNewsFeed({ q: '', cat, mes: '', orden: 'recientes', page: 1, hideFeatured: false })

  const chips = (overview?.categories || []).filter((c) => c.chip).slice(0, MAX_CHIPS)
  const ready = !feed.loading && !feed.refreshing && !feed.failed && Boolean(cat || overview)
  const signature = `${cat}|${overview ? 1 : 0}|${feed.items.map((n) => n.id).join()}`
  // Al cambiar de categoría queda lo anterior, atenuado, hasta tener las notas nuevas.
  if (ready && view?.signature !== signature) {
    setView({ signature, ...arrange(cat ? [] : overview.featured || [], feed.items) })
  }
  const { top, cards } = view || { top: [], cards: [] }

  if (ready && !cat && !feed.items.length) return null

  return (
    <section id="noticias" className="city-section" aria-labelledby="titulo-noticias-inicio">
      <Container>
        <SectionHeader
          title="Lo que pasa"
          highlight="en Trancas."
          titleId="titulo-noticias-inicio"
          showActionOnMobile={false}
          action={
            <Link
              to={ROUTES.news}
              className="inline-flex h-12 items-center gap-2 rounded-full bg-city-ink px-6 text-sm font-semibold text-white"
            >
              Ver todas las noticias <NewsIcon name="arrow" size={16} />
            </Link>
          }
        />

        <div className="nt nt-home">
          {stories === null ? <StoriesSkeleton /> : null}
          {stories?.length ? <NewsStories groups={stories} className="nt-stories" /> : null}

          {chips.length ? (
            <div className="nt-chips" role="group" aria-label="Filtrar noticias por categoría">
              {[{ slug: '', name: 'Todo' }, ...chips].map((c) => (
                <button
                  key={c.slug}
                  type="button"
                  className="nt-chip"
                  aria-pressed={cat === c.slug}
                  onClick={() => setCat(c.slug)}
                >
                  {c.name}
                </button>
              ))}
            </div>
          ) : (
            <div className="nt-chips" aria-hidden="true">
              {overview ? null : [70, 72, 70, 94, 80, 90].map((width, i) => (
                <span key={i} className="nt-chip nt-sk" style={{ width }} />
              ))}
            </div>
          )}

          {feed.failed ? (
            <div className="nt-home__msg" role="alert">
              <p>No pudimos cargar las noticias.</p>
              <button type="button" className="nt-btn nt-btn--ink" onClick={feed.retry}>
                Reintentar
              </button>
            </div>
          ) : !view ? (
            <>
              <FeaturedSkeleton />
              <div className="nt-grid nt-grid--home">
                <CardsSkeleton count={CARDS} />
              </div>
            </>
          ) : (
            <div className={`nt-home__body ${ready ? '' : 'is-refreshing'}`} aria-busy={!ready}>
              {top.length ? (
                <div className="nt-top">
                  <NewsOverlayCard news={top[0]} size="big" loading="lazy" sizes="(min-width: 768px) 60vw, 100vw" />
                  <div className="nt-sidecol">
                    {top.slice(1).map((item) => (
                      <NewsOverlayCard key={item.id} news={item} loading="lazy" sizes="(min-width: 768px) 38vw, 50vw" />
                    ))}
                  </div>
                </div>
              ) : null}
              {cards.length ? (
                <div className="nt-grid nt-grid--home">
                  {cards.map((item) => (
                    <NewsCard key={item.id} news={item} sizes="(min-width: 1200px) 24vw, (min-width: 768px) 48vw, 224px" />
                  ))}
                </div>
              ) : null}
              {!top.length && !cards.length ? (
                <p className="nt-home__msg">Todavía no hay notas de esta categoría.</p>
              ) : null}
            </div>
          )}

          <Link to={newsListPath({ cat })} className="nt-btn nt-btn--ink nt-home__all">
            Ver todas las noticias <NewsIcon name="arrow" size={16} />
          </Link>
        </div>
      </Container>
    </section>
  )
}
