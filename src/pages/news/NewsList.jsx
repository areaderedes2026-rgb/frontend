import { useEffect, useRef, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { NewsStories } from '../../components/city/NewsStories.jsx'
import { ArchiveFilter } from '../../components/news/ArchiveFilter.jsx'
import { FeaturedNews } from '../../components/news/FeaturedNews.jsx'
import { MostRead } from '../../components/news/MostRead.jsx'
import { NewsCard } from '../../components/news/NewsCard.jsx'
import { NewsFilterBar } from '../../components/news/NewsFilterBar.jsx'
import { NewsFiltersDialog } from '../../components/news/NewsFiltersDialog.jsx'
import { NewsHeader } from '../../components/news/NewsHeader.jsx'
import {
  AsideSkeleton,
  CardsSkeleton,
  FeaturedSkeleton,
  StoriesSkeleton,
} from '../../components/news/NewsSkeletons.jsx'
import { TopicTiles } from '../../components/news/TopicTiles.jsx'
import { WhatsappCard } from '../../components/news/WhatsappCard.jsx'
import { NEWS_PAGE_SIZE, useNewsFeed, useNewsOverview, useNewsStories } from '../../hooks/useNewsFeed.js'
import { useScrollMemory } from '../../hooks/useScrollMemory.js'
import { preloadPublicRoute } from '../../routes/publicRoutePreload.js'
import { periodLabel } from '../../utils/newsPeriods.js'
import '../../components/news/noticias.css'

const DEFAULTS = { q: '', cat: '', mes: '', orden: 'recientes', vista: 'grilla', p: 1 }

function readFilters(params) {
  const mes = params.get('mes') || ''
  return {
    q: (params.get('q') || '').slice(0, 120),
    cat: params.get('cat') || '',
    mes: /^\d{4}(-(0[1-9]|1[0-2]))?$/.test(mes) ? mes : '',
    orden: params.get('orden') === 'antiguas' ? 'antiguas' : 'recientes',
    vista: params.get('vista') === 'lista' ? 'lista' : 'grilla',
    p: Math.max(1, Math.floor(Number(params.get('p'))) || 1),
  }
}

export function NewsList() {
  const [params, setParams] = useSearchParams()
  const [dialogOpen, setDialogOpen] = useState(false)
  const contentRef = useRef(null)
  const filters = readFilters(params)
  const filtering = Boolean(filters.q || filters.cat || filters.mes)

  const { overview, loading: overviewLoading } = useNewsOverview()
  const stories = useNewsStories()
  // Si las destacadas no cargan, esas notas tienen que aparecer en la grilla.
  const withFeatured = !filtering && filters.orden === 'recientes' && !overview?.failed
  const feed = useNewsFeed({ ...filters, page: filters.p, hideFeatured: withFeatured })
  useScrollMemory(!feed.loading && !overviewLoading && stories !== null)

  // La página de la nota queda lista para que abra al instante.
  useEffect(() => {
    if (!feed.loading) preloadPublicRoute('newsDetail')
  }, [feed.loading])

  const categories = overview?.categories || []
  const archive = overview?.archive || []
  const category = categories.find((c) => c.slug === filters.cat)

  /** Si ya bajó por la página, los resultados nuevos se muestran desde el principio. */
  function showFromStart() {
    const content = contentRef.current
    if (content && content.getBoundingClientRect().top < 0) {
      content.scrollIntoView({ block: 'start', behavior: 'instant' })
    }
  }

  function change(patch, { keepPage = false } = {}) {
    setParams(
      (current) => {
        const next = { ...readFilters(current), ...(keepPage ? {} : { p: 1 }), ...patch }
        return Object.fromEntries(
          Object.entries(next)
            .filter(([name, value]) => value !== DEFAULTS[name])
            .map(([name, value]) => [name, String(value)]),
        )
      },
      { replace: true, preventScrollReset: true },
    )
    if (!keepPage) showFromStart()
  }

  const clear = () => change({ q: '', cat: '', mes: '' })
  const describe = [
    category?.name,
    filters.mes ? periodLabel(filters.mes, { withYear: true }) : '',
    filters.q ? `“${filters.q}”` : '',
  ].filter(Boolean)

  return (
    <div className="nt">
      <div className="nt-w">
        <NewsHeader query={filters.q} onSearch={(q) => change({ q })} whatsappUrl={overview?.whatsappChannelUrl} />
      </div>

      <div ref={contentRef} className="nt-anchor" />
      <NewsFilterBar
        categories={categories}
        filters={filters}
        loading={overviewLoading}
        onChange={change}
        onOpenFilters={() => setDialogOpen(true)}
      />

      <div className="nt-w">
        {filtering ? null : stories === null ? (
          <StoriesSkeleton />
        ) : stories.length ? (
          <section aria-label="Historias">
            <NewsStories groups={stories} className="nt-stories" />
          </section>
        ) : null}

        {!withFeatured ? null : overviewLoading ? (
          <FeaturedSkeleton />
        ) : (
          <FeaturedNews items={overview.featured} />
        )}

        <div className="nt-main">
          <section aria-labelledby="nt-ultimas" aria-busy={feed.refreshing || feed.loading}>
            <div className="nt-sec nt-sec--main">
              <h2 id="nt-ultimas">{filtering ? 'Resultados' : 'Últimas noticias'}</h2>
              {filtering ? (
                <button type="button" onClick={clear}>
                  Limpiar filtros
                </button>
              ) : null}
            </div>
            {filtering ? (
              <p className="nt-found" role="status">
                {feed.refreshing || feed.loading
                  ? 'Buscando…'
                  : `${feed.total} ${feed.total === 1 ? 'nota' : 'notas'} · ${describe.join(' · ')}`}
              </p>
            ) : null}

            {feed.failed ? (
              <div className="nt-c nt-empty" role="alert">
                <h3>No pudimos cargar las noticias</h3>
                <p>Revisá tu conexión y volvé a intentar.</p>
                <button type="button" className="nt-btn nt-btn--ink" onClick={feed.retry}>
                  Reintentar
                </button>
              </div>
            ) : !feed.loading && !feed.items.length ? (
              <div className="nt-c nt-empty">
                <h3>No encontramos notas con esa búsqueda</h3>
                <p>Probá con otra palabra, elegí otro tema o mirá todas las noticias.</p>
                <button type="button" className="nt-btn nt-btn--ink" onClick={clear}>
                  Ver todas las noticias
                </button>
              </div>
            ) : (
              <>
                <div
                  key={`${filters.q}|${filters.cat}|${filters.mes}|${filters.orden}`}
                  className={`nt-grid nt-fade ${filters.vista === 'lista' ? 'nt-grid--list' : ''} ${
                    feed.refreshing ? 'is-refreshing' : ''
                  }`}
                >
                  {feed.items.map((news) => (
                    <NewsCard key={news.id} news={news} />
                  ))}
                  {feed.loading || feed.loadingMore ? <CardsSkeleton count={feed.loading ? NEWS_PAGE_SIZE : 3} /> : null}
                </div>
                {feed.loading ? null : (
                  <div className="nt-more">
                    {feed.items.length < feed.total ? (
                      <button
                        type="button"
                        className="nt-btn nt-btn--ink"
                        disabled={feed.loadingMore}
                        onClick={() => change({ p: filters.p + 1 }, { keepPage: true })}
                      >
                        {feed.loadingMore ? 'Cargando…' : 'Cargar más noticias'}
                      </button>
                    ) : null}
                    <div className="nt-pbar" aria-hidden="true">
                      <span style={{ width: `${(feed.items.length / feed.total) * 100}%` }} />
                    </div>
                    <small role="status">
                      Mostrando {feed.items.length} de {feed.total}
                    </small>
                  </div>
                )}
              </>
            )}
          </section>

          <aside className="nt-aside" aria-label="Más noticias">
            {overviewLoading ? <AsideSkeleton /> : <MostRead items={overview.mostRead} />}
            <ArchiveFilter archive={archive} value={filters.mes} onChange={(mes) => change({ mes })} />
            <WhatsappCard url={overview?.whatsappChannelUrl} />
          </aside>
        </div>

        <TopicTiles topics={overview?.topics} onOpenAll={() => setDialogOpen(true)} onSelect={showFromStart} />
      </div>

      <NewsFiltersDialog
        open={dialogOpen}
        onClose={() => setDialogOpen(false)}
        categories={categories}
        archive={archive}
        filters={filters}
        onChange={change}
      />
    </div>
  )
}
