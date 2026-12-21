import { useEffect, useMemo, useState } from 'react'
import { useLocation } from 'react-router-dom'
import { CityHero } from '../components/city/CityHero.jsx'
import { HomeNewsSection } from '../components/city/HomeNewsSection.jsx'
import { HomeWorksSection } from '../components/city/HomeWorksSection.jsx'
import { NeighborhoodSection } from '../components/city/NeighborhoodSection.jsx'
import { SectionHeader } from '../components/city/SectionHeader.jsx'
import { HomeMapSection } from '../components/map/HomeMapSection.jsx'
import { HomeEventsAgenda } from '../components/home/HomeEventsAgenda.jsx'
import { HomeParticipation } from '../components/civic/HomeParticipation.jsx'
import { HomeDiscoverTrancas } from '../components/discover/HomeDiscoverTrancas.jsx'
import { HomeEmergencyWhatsApp } from '../components/emergency/HomeEmergencyWhatsApp.jsx'
import { AreasCarousel } from '../components/home/AreasCarousel.jsx'
import { RevealOnScroll } from '../components/home/RevealOnScroll.jsx'
import { Container } from '../components/ui/Container.jsx'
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
      <HomeMapSection />

      <HomeEventsAgenda events={visibleEvents} loading={eventsLoading} />
      <HomeParticipation />
      <HomeDiscoverTrancas />

      <section id="areas" className="city-section" aria-labelledby="titulo-areas-inicio">
        <Container>
          <SectionHeader
            titleId="titulo-areas-inicio"
            title="Áreas"
            highlight="municipales."
            description="Conocé las dependencias, sus funciones y la información principal de cada área."
          />
          <RevealOnScroll variant="slow" className="mt-8">
            <AreasCarousel showHeader={false} tone="light" />
          </RevealOnScroll>
        </Container>
      </section>

      <HomeEmergencyWhatsApp content={homeEmergencyContent} loading={homeEmergencyLoading} />
    </>
  )
}
