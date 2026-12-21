import { useMemo } from 'react'
import { Link } from 'react-router-dom'
import { DEFAULT_HOME_HERO_CONTENT, getActiveHomeHeroSlides } from '../../data/homeHeroContent.js'
import { DEFAULT_HOME_LIVE_CONTENT, mergeHomeLiveContent } from '../../data/homeLiveContent.js'
import { getResponsiveMediaImage } from '../../utils/imageUrl.js'
import { AssistantSearch } from './AssistantSearch.jsx'
import { getCityGreeting } from './cityGreeting.js'
import { IconMoon, IconSun } from './cityIcons.jsx'
import { LiveNowPanel } from './LiveNowPanel.jsx'

function ChipLink({ href, children }) {
  const className =
    'city-glass-chip inline-flex h-11 shrink-0 snap-start items-center rounded-full px-4 text-sm font-semibold text-white transition hover:bg-white/20 focus:outline-none focus-visible:ring-2 focus-visible:ring-white'
  if (!href) return <span className={className}>{children}</span>
  if (href.startsWith('http') || href.startsWith('#')) {
    return (
      <a href={href} className={className}>
        {children}
      </a>
    )
  }
  return (
    <Link to={href} className={className}>
      {children}
    </Link>
  )
}

export function CityHero({
  heroContent = DEFAULT_HOME_HERO_CONTENT,
  liveContent,
  events = [],
  loading = false,
}) {
  const live = mergeHomeLiveContent(DEFAULT_HOME_LIVE_CONTENT, liveContent || {})
  const greeting = getCityGreeting()
  const slide = useMemo(() => getActiveHomeHeroSlides(heroContent)[0], [heroContent])
  const imageUrl = slide?.imageUrl || DEFAULT_HOME_HERO_CONTENT.slides[0].imageUrl
  const mobileUrl = slide?.mobileImageUrl || imageUrl
  const alt = slide?.imageAlt || 'Calle de Trancas al atardecer'
  const desktopMedia = getResponsiveMediaImage(imageUrl, {
    widths: [768, 1024, 1280, 1600, 1920, 2400],
    fallbackWidth: 1600,
    sizes: '100vw',
  })
  const mobileMedia = getResponsiveMediaImage(mobileUrl, {
    widths: [360, 430, 640, 768],
    fallbackWidth: 768,
    sizes: '100vw',
  })

  return (
    <section
      className="relative mx-2.5 mt-2.5 overflow-hidden rounded-[28px] text-white min-[768px]:mx-4 min-[768px]:mt-4 min-[768px]:rounded-[40px] min-[1200px]:h-[min(100svh-32px,900px)] min-[1200px]:min-h-[640px]"
      aria-label="Inicio de Trancas"
    >
      <div className="absolute inset-0">
        <picture>
          {mobileMedia.srcSet ? (
            <source
              media="(max-width: 767px)"
              srcSet={mobileMedia.srcSet}
              sizes={mobileMedia.sizes}
            />
          ) : null}
          <img
            src={desktopMedia.src || imageUrl}
            srcSet={desktopMedia.srcSet || undefined}
            sizes={desktopMedia.sizes}
            alt={alt}
            width={1600}
            height={900}
            fetchPriority="high"
            decoding="async"
            className="h-full w-full object-cover object-center"
          />
        </picture>
        <div className="absolute inset-0 bg-linear-to-b from-[#071018]/55 via-[#071018]/15 to-[#071018]/78" />
        <div className="absolute inset-x-0 bottom-0 h-1/2 bg-linear-to-t from-[#071018]/80 to-transparent" />
      </div>

      <div className="relative z-10 flex h-full flex-col px-4 pb-5 pt-[92px] min-[768px]:px-8 min-[768px]:pb-8 min-[1200px]:justify-end min-[1200px]:px-10 min-[1200px]:pb-10 min-[1200px]:pt-[132px]">
        <div className="grid items-end gap-6 min-[1200px]:grid-cols-[minmax(0,1fr)_400px] min-[1200px]:gap-8">
          <div className={`city-hero-enter max-w-4xl ${loading ? 'opacity-80' : ''}`}>
            <p className="inline-flex max-w-full items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3 py-1.5 text-sm font-medium text-white/95 backdrop-blur-md">
              {greeting.isNight ? <IconMoon className="h-4 w-4 text-city-sun" /> : <IconSun className="h-4 w-4 text-city-sun" />}
              <span className="truncate">
                {greeting.greeting}, vecino
                <span className="text-white/70">
                  {' '}
                  · <span className="min-[768px]:hidden">{greeting.shortDate}</span>
                  <span className="hidden min-[768px]:inline">{greeting.longDate}</span>
                </span>
              </span>
            </p>
            <h1 className="mt-4 font-display text-[52px] font-bold leading-[0.9] tracking-[-0.045em] min-[768px]:text-[clamp(52px,9vw,132px)]">
              <span className="block text-white">{live.headlineLine1 || 'Trancas,'}</span>
              <span className="block text-city-blue-photo">{live.headlineLine2 || 'tierra gaucha.'}</span>
            </h1>
            <div className="mt-6 hidden min-[768px]:block">
              <AssistantSearch
                placeholder={live.assistantPlaceholder}
                placeholderMobile={live.assistantPlaceholderMobile}
              />
            </div>
            <div className="mt-4 min-[768px]:hidden">
              <AssistantSearch
                compact
                hideMic
                placeholder={live.assistantPlaceholder}
                placeholderMobile={live.assistantPlaceholderMobile}
              />
            </div>
            <div className="city-chip-scroll mt-4 flex gap-2 overflow-x-auto scroll-smooth snap-x snap-mandatory pb-1 min-[768px]:flex-wrap min-[768px]:overflow-visible">
              {(live.chips || []).map((chip) => (
                <ChipLink key={chip.id} href={chip.href}>
                  {chip.label}
                </ChipLink>
              ))}
            </div>
          </div>
          <LiveNowPanel
            liveContent={live}
            events={events}
            className="city-hero-enter w-full min-[1200px]:justify-self-end"
          />
        </div>
      </div>
    </section>
  )
}
