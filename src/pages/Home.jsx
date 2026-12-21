import { useEffect, useMemo, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { CityHero } from '../components/city/CityHero.jsx'
import { HomeNewsSection } from '../components/city/HomeNewsSection.jsx'
import { HomeWorksSection } from '../components/city/HomeWorksSection.jsx'
import { NeighborhoodSection } from '../components/city/NeighborhoodSection.jsx'
import { HomeInteractiveMap } from '../components/home/HomeInteractiveMap.jsx'
import { HomeEventsAgenda } from '../components/home/HomeEventsAgenda.jsx'
import { HomeEmergencyNumbers } from '../components/home/HomeEmergencyNumbers.jsx'
import { AreasCarousel } from '../components/home/AreasCarousel.jsx'
import { RevealOnScroll } from '../components/home/RevealOnScroll.jsx'
import { StorySection } from '../components/home/StorySection.jsx'
import { DEFAULT_HOME_HERO_CONTENT, mergeHomeHeroContent } from '../data/homeHeroContent.js'
import { DEFAULT_HOME_LIVE_CONTENT, mergeHomeLiveContent } from '../data/homeLiveContent.js'
import {
  DEFAULT_HOME_EMERGENCY_CONTENT,
  mergeHomeEmergencyContent,
} from '../data/homeEmergencyContent.js'
import { DEFAULT_HOME_MAP_CONTENT, mergeHomeMapContent } from '../data/homeMapContent.js'
import { useNewsList } from '../hooks/useNewsList.js'
import { fetchPublicEvents } from '../services/eventsService.js'
import { fetchHomeEmergencyContent } from '../services/homeEmergencyService.js'
import { fetchHomeHeroContent } from '../services/homeHeroService.js'
import { fetchHomeLiveContent } from '../services/homeLiveService.js'
import { fetchHomeMapContent } from '../services/homeMapService.js'
import { fetchHomeWorks } from '../services/worksService.js'
import { sortPublicEventsForDisplay } from '../utils/publicEvents.js'
import { ROUTES } from '../utils/constants.js'

export function Home() {
  const location = useLocation()
  const { items: news, loading: newsLoading } = useNewsList()
  const [homeHeroContent, setHomeHeroContent] = useState(DEFAULT_HOME_HERO_CONTENT)
  const [homeHeroLoading, setHomeHeroLoading] = useState(true)
  const [homeLiveContent, setHomeLiveContent] = useState(DEFAULT_HOME_LIVE_CONTENT)
  const [homeMapContent, setHomeMapContent] = useState(DEFAULT_HOME_MAP_CONTENT)
  const [homeEmergencyContent, setHomeEmergencyContent] = useState(DEFAULT_HOME_EMERGENCY_CONTENT)
  const [homeEmergencyLoading, setHomeEmergencyLoading] = useState(true)
  const [events, setEvents] = useState([])
  const [eventsLoading, setEventsLoading] = useState(true)
  const [homeWorks, setHomeWorks] = useState([])
  const [homeWorksLoading, setHomeWorksLoading] = useState(true)

  const visibleEvents = useMemo(() => sortPublicEventsForDisplay(events), [events])
  const showEventsSection = eventsLoading || visibleEvents.length > 0
  const hasPublishedEvents = visibleEvents.length > 0
  const areasTone = hasPublishedEvents ? 'light' : 'accent'
  const mapTone = hasPublishedEvents ? 'accent' : 'light'
  const accessTone = hasPublishedEvents ? 'light' : 'accent'
  const accessIsAccent = accessTone === 'accent'

  useEffect(() => {
    let cancelled = false
    async function loadHero() {
      try {
        const remote = await fetchHomeHeroContent()
        if (!cancelled) {
          setHomeHeroContent(mergeHomeHeroContent(DEFAULT_HOME_HERO_CONTENT, remote || {}))
        }
      } catch {
        if (!cancelled) {
          setHomeHeroContent(DEFAULT_HOME_HERO_CONTENT)
        }
      } finally {
        if (!cancelled) {
          setHomeHeroLoading(false)
        }
      }
    }
    void loadHero()
    return () => {
      cancelled = true
    }
  }, [])

  useEffect(() => {
    let cancelled = false
    async function loadLive() {
      try {
        const remote = await fetchHomeLiveContent()
        if (!cancelled) {
          setHomeLiveContent(mergeHomeLiveContent(DEFAULT_HOME_LIVE_CONTENT, remote || {}))
        }
      } catch {
        if (!cancelled) setHomeLiveContent(DEFAULT_HOME_LIVE_CONTENT)
      }
    }
    void loadLive()
    return () => {
      cancelled = true
    }
  }, [])

  useEffect(() => {
    let cancelled = false
    async function loadMap() {
      try {
        const remote = await fetchHomeMapContent()
        if (!cancelled) {
          setHomeMapContent(mergeHomeMapContent(DEFAULT_HOME_MAP_CONTENT, remote || {}))
        }
      } catch {
        if (!cancelled) {
          setHomeMapContent(DEFAULT_HOME_MAP_CONTENT)
        }
      }
    }
    void loadMap()
    return () => {
      cancelled = true
    }
  }, [])

  useEffect(() => {
    let cancelled = false
    async function loadEmergency() {
      try {
        const remote = await fetchHomeEmergencyContent()
        if (!cancelled) {
          setHomeEmergencyContent(
            mergeHomeEmergencyContent(DEFAULT_HOME_EMERGENCY_CONTENT, remote || {}),
          )
        }
      } catch {
        if (!cancelled) {
          setHomeEmergencyContent(DEFAULT_HOME_EMERGENCY_CONTENT)
        }
      } finally {
        if (!cancelled) setHomeEmergencyLoading(false)
      }
    }
    void loadEmergency()
    return () => {
      cancelled = true
    }
  }, [])

  useEffect(() => {
    let cancelled = false
    fetchPublicEvents()
      .then((list) => {
        if (cancelled) return
        setEvents(Array.isArray(list) ? list : [])
      })
      .catch(() => {
        if (!cancelled) setEvents([])
      })
      .finally(() => {
        if (!cancelled) setEventsLoading(false)
      })
    return () => {
      cancelled = true
    }
  }, [])

  useEffect(() => {
    let cancelled = false
    fetchHomeWorks()
      .then((list) => {
        if (!cancelled) setHomeWorks(Array.isArray(list) ? list : [])
      })
      .catch(() => {
        if (!cancelled) setHomeWorks([])
      })
      .finally(() => {
        if (!cancelled) setHomeWorksLoading(false)
      })
    return () => {
      cancelled = true
    }
  }, [])

  useEffect(() => {
    if (!location.hash) return
    const id = location.hash.replace('#', '')
    const t = window.setTimeout(() => {
      document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' })
    }, 80)
    return () => window.clearTimeout(t)
  }, [location.hash])

  return (
    <>
      <CityHero
        heroContent={homeHeroContent}
        liveContent={homeLiveContent}
        events={visibleEvents}
        loading={homeHeroLoading}
      />
      <NeighborhoodSection events={visibleEvents} mapContent={homeMapContent} />

      <HomeNewsSection news={news} loading={newsLoading} />
      <HomeWorksSection works={homeWorks} loading={homeWorksLoading} />

      {showEventsSection ? (
        <HomeEventsAgenda events={visibleEvents} loading={eventsLoading} />
      ) : null}

      <StorySection
        eyebrow="Áreas municipales"
        title="Explorá las áreas municipales"
        subtitle="Conocé las dependencias, sus funciones y la información principal de cada área."
        tone={areasTone}
        className="relative z-0"
      >
        <RevealOnScroll variant="slow">
          <AreasCarousel showHeader={false} tone={areasTone} />
        </RevealOnScroll>
      </StorySection>

      <StorySection
        eyebrow="Mapa de Trancas"
        title="Puntos clave del municipio"
        subtitle="Explorá ubicaciones importantes y conocé información útil directamente desde el mapa interactivo."
        tone={mapTone}
        className="relative"
        id="mapa"
        contentClassName="pb-6 sm:pb-8"
      >
        <RevealOnScroll variant="slow">
          <HomeInteractiveMap content={homeMapContent} />
        </RevealOnScroll>
      </StorySection>

      <HomeEmergencyNumbers
        content={homeEmergencyContent}
        loading={homeEmergencyLoading}
        previousTone={mapTone}
      />

      <StorySection
        eyebrow="Gestiones"
        title="Accesos directos"
        subtitle="Seleccioná la opción que necesitás para continuar con tu trámite o consulta."
        tone={accessTone}
        className="relative"
      >
        <div className="grid gap-5 sm:grid-cols-3">
          {[
            {
              title: 'Iniciar trámite',
              text: 'Entrá al directorio y comenzá tu gestión.',
              to: ROUTES.services,
              cta: 'Ir a servicios',
            },
            {
              title: 'Enviar consulta',
              text: 'Canal ciudadano para consultas y seguimiento.',
              to: ROUTES.atencionCiudadano,
              cta: 'Ir a atención',
            },
            {
              title: 'Ver novedades',
              text: 'Últimas noticias y comunicados oficiales.',
              to: ROUTES.news,
              cta: 'Ir a noticias',
            },
          ].map((card, i) => (
            <RevealOnScroll key={card.title} variant="slow" delayMs={i * 120} className="h-full">
              <article
                className={`group relative flex h-full flex-col overflow-hidden rounded-[1.75rem] p-6 transition-all duration-500 hover:-translate-y-1 ${
                  accessIsAccent
                    ? 'border border-white/14 bg-white/[0.07] shadow-[inset_0_1px_0_rgba(255,255,255,0.08)] hover:border-sky-200/60 hover:bg-white/11'
                    : 'border border-white/70 bg-white/72 shadow-[0_16px_50px_-34px_rgba(23,27,34,0.45)] ring-1 ring-[#171b22]/5 backdrop-blur hover:border-sky-200/80 hover:bg-white/85'
                }`}
              >
                <span
                  className={`pointer-events-none absolute -right-10 -top-10 h-24 w-24 rounded-full blur-2xl transition ${
                    accessIsAccent ? 'bg-sky-300/10 group-hover:bg-sky-300/18' : 'bg-sky-300/16 group-hover:bg-sky-300/24'
                  }`}
                  aria-hidden
                />
                <span
                  className={`mb-5 inline-flex h-11 w-11 items-center justify-center rounded-2xl border text-sm font-bold ${
                    accessIsAccent
                      ? 'border-white/12 bg-white/8 text-sky-100'
                      : 'border-[#ddd7ca] bg-[#171b22] text-white'
                  }`}
                >
                  0{i + 1}
                </span>
                <h3 className={`text-lg font-semibold ${accessIsAccent ? 'text-white' : 'text-[#171b22]'}`}>{card.title}</h3>
                <p className={`mt-2 flex-1 text-sm leading-relaxed ${accessIsAccent ? 'text-slate-200' : 'text-[#4b505a]'}`}>{card.text}</p>
                <Link
                  to={card.to}
                  className={`mt-5 inline-flex items-center gap-1 text-sm font-semibold transition-colors ${
                    accessIsAccent ? 'text-sky-200 hover:text-white' : 'text-sky-800 hover:text-[#0f1319]'
                  }`}
                >
                  {card.cta}
                  <span className="transition-transform duration-200 group-hover:translate-x-0.5" aria-hidden>
                    →
                  </span>
                </Link>
              </article>
            </RevealOnScroll>
          ))}
        </div>
      </StorySection>
    </>
  )
}
