import { useEffect, useMemo, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { RevealOnScroll } from '../../components/home/RevealOnScroll.jsx'
import { Container } from '../../components/ui/Container.jsx'
import { PageListHeroHeader } from '../../components/shared/PageListHeroHeader.jsx'
import { LazyInteractiveMap } from '../../components/map/LazyInteractiveMap.jsx'
import { BentoGrid } from '../../components/discover/BentoGrid.jsx'
import { DEFAULT_TOURISM_PAGE_CONTENT } from '../../data/tourismPageContent.js'
import {
  DEFAULT_TOURISM_PAGE_HERO,
  TOURISM_LIST_DEFAULT_HERO_IMAGE,
  mergePageHeroCover,
  pageHeroToHeaderProps,
} from '../../data/pageHeroCoverContent.js'
import { fetchSitePageBanner } from '../../services/sitePageBannerService.js'
import { fetchTourismGuide } from '../../services/tourismGuideService.js'
import { isApiConfigured } from '../../utils/apiConfig.js'
import { ROUTES } from '../../utils/constants.js'
import { getResponsiveMediaImage } from '../../utils/imageUrl.js'
import { useGuideMapData } from '../../hooks/useGuideMapData.js'
import { usePageSeo } from '../../hooks/usePageSeo.js'

export function Turismo() {
  const page = DEFAULT_TOURISM_PAGE_CONTENT
  const apiEnabled = isApiConfigured()
  const location = useLocation()
  const [guide, setGuide] = useState(null)
  const [pageContent, setPageContent] = useState(DEFAULT_TOURISM_PAGE_HERO)
  const [pageContentHydrated, setPageContentHydrated] = useState(!apiEnabled)
  const mapData = useGuideMapData()

  usePageSeo({
    title: 'Descubrí Trancas | Guía turística',
    description:
      'Historia, paisajes, gastronomía y hospedajes de Trancas. Guía turística municipal con mapa y contactos.',
    image: pageContent.heroImageUrl || '/rio.jpeg',
  })

  useEffect(() => {
    let cancelled = false
    fetchTourismGuide().then((g) => {
      if (!cancelled) setGuide(g)
    })
    return () => {
      cancelled = true
    }
  }, [])

  useEffect(() => {
    let cancelled = false
    if (!apiEnabled) return () => {}
    fetchSitePageBanner('tourism')
      .then((content) => {
        if (!cancelled) setPageContent(mergePageHeroCover(DEFAULT_TOURISM_PAGE_HERO, content))
      })
      .catch(() => {
        if (!cancelled) setPageContent(DEFAULT_TOURISM_PAGE_HERO)
      })
      .finally(() => {
        if (!cancelled) setPageContentHydrated(true)
      })
    return () => {
      cancelled = true
    }
  }, [apiEnabled])

  useEffect(() => {
    if (!location.hash) return
    const id = location.hash.replace('#', '')
    const t = window.setTimeout(() => {
      document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' })
    }, 120)
    return () => window.clearTimeout(t)
  }, [location.hash, guide, mapData.loading])

  const featured = useMemo(
    () => (mapData.attractions || []).filter((p) => p.featured),
    [mapData.attractions],
  )
  const itineraries = guide?.itineraries || []
  const practical = guide?.practical || {}

  const heroImage =
    pageContent.heroImageUrl?.trim() ||
    guide?.heroImageUrl?.trim() ||
    page.heroImageUrl?.trim() ||
    TOURISM_LIST_DEFAULT_HERO_IMAGE

  const heroProps = {
    ...(pageContentHydrated ? pageHeroToHeaderProps(pageContent, DEFAULT_TOURISM_PAGE_HERO) : {}),
    title: pageContent.heroTitle || 'Descubrí Trancas',
    imageUrl: pageContentHydrated ? heroImage : '',
    contentReady: pageContentHydrated,
  }

  return (
    <section className="relative -mt-[calc(var(--navbar-h,5rem)+1.5rem)] overflow-hidden bg-city-bg pb-10 sm:-mt-[calc(var(--navbar-h,5rem)+2rem)] sm:pb-14">
      <PageListHeroHeader {...heroProps} />

      <Container className="relative">
        <section id="historia-patrimonio" className="scroll-mt-28 pt-10">
          <h2 className="font-display text-[28px] font-bold text-city-ink min-[1200px]:text-[36px]">Explorá la guía</h2>
          <p className="mt-2 max-w-xl text-sm text-city-muted">
            Historia, naturaleza, sabores y dónde quedarte. Todo editable desde el panel municipal.
          </p>
          <div className="mt-6">
            <BentoGrid tiles={guide?.tiles || []} loading={!guide} />
          </div>
        </section>

        <section id="paisajes" className="scroll-mt-28 mt-14">
          <h2 className="font-display text-[28px] font-bold text-city-ink min-[1200px]:text-[36px]">
            Atractivos destacados
          </h2>
          {mapData.loading ? (
            <div className="mt-6 grid gap-4 min-[768px]:grid-cols-2 min-[1200px]:grid-cols-3">
              {[1, 2, 3].map((n) => (
                <div key={n} className="city-media-skeleton h-56 rounded-[24px]" />
              ))}
            </div>
          ) : featured.length ? (
            <ul className="mt-6 grid gap-4 min-[768px]:grid-cols-2 min-[1200px]:grid-cols-3">
              {featured.map((place) => {
                const media = place.imageUrl
                  ? getResponsiveMediaImage(place.imageUrl, { widths: [400, 720], fallbackWidth: 720, sizes: '33vw' })
                  : null
                return (
                  <li key={place.slug}>
                    <Link
                      to={ROUTES.tourismPlaceDetail(place.slug)}
                      className="group block overflow-hidden rounded-[24px] bg-white shadow-city-card"
                    >
                      {media?.src ? (
                        <img
                          src={media.src}
                          srcSet={media.srcSet || undefined}
                          sizes={media.sizes}
                          alt=""
                          className="h-44 w-full object-cover transition duration-500 group-hover:scale-105"
                          loading="lazy"
                        />
                      ) : (
                        <div className="h-28 bg-slate-100" />
                      )}
                      <span className="block p-5">
                        <span className="text-[11px] font-bold uppercase tracking-wide text-city-blue">
                          {place.category}
                        </span>
                        <span className="mt-1 block font-display text-[22px] font-bold text-city-ink">{place.name}</span>
                        <span className="mt-1 line-clamp-2 text-sm text-city-muted">{place.shortDescription}</span>
                      </span>
                    </Link>
                  </li>
                )
              })}
            </ul>
          ) : (
            <p className="mt-4 rounded-[20px] border border-dashed border-city-border bg-white px-5 py-6 text-sm text-city-muted">
              Todavía no hay atractivos marcados como destacados. Marcá «Destacado» en Turismo → Atractivos.
            </p>
          )}
        </section>

        {itineraries.length ? (
          <section id="itinerarios" className="scroll-mt-28 mt-14">
            <h2 className="font-display text-[28px] font-bold text-city-ink min-[1200px]:text-[36px]">
              Itinerarios sugeridos
            </h2>
            <ul className="mt-6 grid gap-4 min-[768px]:grid-cols-2">
              {itineraries.map((it) => (
                <li key={it.id || it.title} className="rounded-[24px] bg-white p-6 shadow-city-card">
                  <h3 className="font-display text-[22px] font-bold text-city-ink">{it.title}</h3>
                  {it.description ? <p className="mt-2 text-sm text-city-muted">{it.description}</p> : null}
                  <ol className="mt-4 list-decimal space-y-1 pl-5 text-sm text-city-ink">
                    {(it.stops || []).map((stop, i) => (
                      <li key={`${stop}-${i}`}>{stop}</li>
                    ))}
                  </ol>
                </li>
              ))}
            </ul>
          </section>
        ) : null}

        <section id="mapa-turismo" className="scroll-mt-28 mt-14">
          <h2 className="font-display text-[28px] font-bold text-city-ink min-[1200px]:text-[36px]">Mapa turístico</h2>
          <p className="mt-2 text-sm text-city-muted">Paseos, dónde comer y dónde dormir.</p>
          <div className="mt-5">
            <LazyInteractiveMap
              places={mapData.places}
              categories={mapData.categories}
              status={mapData.loading ? 'loading' : mapData.failed ? 'error' : 'ready'}
              onRetry={mapData.retry}
              initialLayer="turismo,gastronomia,hospedajes"
            />
          </div>
        </section>

        <section id="info-practica" className="scroll-mt-28 mt-14 mb-8">
          <h2 className="font-display text-[28px] font-bold text-city-ink min-[1200px]:text-[36px]">
            Información práctica
          </h2>
          <div className="mt-6 grid gap-4 min-[768px]:grid-cols-3">
            <PracticalCard
              title="Cómo llegar"
              pending={practical.howToArrive?.pending !== false || !practical.howToArrive?.text}
              text={practical.howToArrive?.text}
            />
            <PracticalCard
              title="Contacto de turismo"
              pending={practical.contact?.pending !== false}
              text={[
                practical.contact?.name,
                practical.contact?.hours,
                practical.contact?.phone,
                practical.contact?.email,
              ]
                .filter(Boolean)
                .join('\n')}
            />
            <PracticalCard
              title="Datos útiles"
              pending={practical.useful?.pending !== false || !(practical.useful?.items || []).length}
              text={(practical.useful?.items || []).join('\n')}
            />
          </div>
        </section>
      </Container>
    </section>
  )
}

function PracticalCard({ title, pending, text }) {
  return (
    <article className="rounded-[24px] bg-white p-6 shadow-city-card">
      <h3 className="font-display text-[20px] font-bold text-city-ink">{title}</h3>
      {pending ? (
        <p className="mt-3 rounded-2xl bg-amber-50 px-3 py-2 text-sm text-amber-900">
          Pendiente de completar por el municipio. No hay distancias, horarios ni datos históricos publicados aquí.
        </p>
      ) : (
        <p className="mt-3 whitespace-pre-wrap text-sm leading-relaxed text-city-muted">{text}</p>
      )}
    </article>
  )
}
