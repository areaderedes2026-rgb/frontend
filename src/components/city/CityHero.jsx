import { useEffect, useMemo, useState } from 'react'
import { motion, useReducedMotion, useScroll, useTransform } from 'motion/react'
import { DEFAULT_HOME_HERO_CONTENT, getActiveHomeHeroSlides } from '../../data/homeHeroContent.js'
import { DEFAULT_HOME_LIVE_CONTENT, mergeHomeLiveContent } from '../../data/homeLiveContent.js'
import { getResponsiveMediaImage } from '../../utils/imageUrl.js'
import { readHeroImageCache, writeHeroImageCache } from '../../utils/heroImageCache.js'
import { getCityGreeting } from './cityGreeting.js'
import { IconMoon, IconSun } from './cityIcons.jsx'
import { LiveNowPanel } from './LiveNowPanel.jsx'
import { ProgressiveImage } from './ProgressiveImage.jsx'

const EASE = [0.22, 1, 0.36, 1]

export function CityHero({
  heroContent = DEFAULT_HOME_HERO_CONTENT,
  liveContent,
  events = [],
  loading = false,
}) {
  const reduce = useReducedMotion()
  const live = mergeHomeLiveContent(DEFAULT_HOME_LIVE_CONTENT, liveContent || {})
  const greeting = getCityGreeting()
  const slide = useMemo(() => getActiveHomeHeroSlides(heroContent)[0], [heroContent])
  const [cached, setCached] = useState(() =>
    typeof window === 'undefined' ? { imageUrl: '', mobileImageUrl: '' } : readHeroImageCache(),
  )

  const remoteUrl = String(slide?.imageUrl || '').trim()
  const remoteMobile = String(slide?.mobileImageUrl || '').trim()
  const imageUrl = remoteUrl || cached.imageUrl
  const mobileUrl = remoteMobile || cached.mobileImageUrl || imageUrl
  const alt = slide?.imageAlt || 'Trancas'

  useEffect(() => {
    if (!remoteUrl) return
    writeHeroImageCache({ imageUrl: remoteUrl, mobileImageUrl: remoteMobile })
    setCached({ imageUrl: remoteUrl, mobileImageUrl: remoteMobile })
  }, [remoteMobile, remoteUrl])

  const desktopMedia = imageUrl
    ? getResponsiveMediaImage(imageUrl, {
        widths: [768, 1024, 1280, 1600, 1920, 2400],
        fallbackWidth: 1600,
        sizes: '100vw',
      })
    : null
  const mobileMedia = mobileUrl
    ? getResponsiveMediaImage(mobileUrl, {
        widths: [360, 430, 640, 768],
        fallbackWidth: 768,
        sizes: '100vw',
      })
    : null

  const { scrollY } = useScroll()
  const imgY = useTransform(scrollY, [0, 480], [0, reduce ? 0 : 80])
  const contentY = useTransform(scrollY, [0, 360], [0, reduce ? 0 : -28])
  const contentOp = useTransform(scrollY, [0, 320], [1, reduce ? 1 : 0.15])
  const dimOp = useTransform(scrollY, [0, 400], [0.55, reduce ? 0.55 : 0.82])

  const line1 = live.headlineLine1 || 'Trancas,'
  const line2 = live.headlineLine2 || 'tierra gaucha.'

  return (
    <section
      className="relative mx-4 mt-2.5 min-w-0 overflow-hidden rounded-[28px] text-white min-[400px]:mx-5 min-[768px]:mx-6 min-[768px]:mt-4 min-[768px]:rounded-[40px] min-[1200px]:h-[min(100svh-32px,900px)] min-[1200px]:min-h-[640px]"
      aria-label="Inicio de Trancas"
    >
      <motion.div className="absolute inset-0" style={{ y: imgY }}>
        {desktopMedia?.src || mobileMedia?.src ? (
          <>
            <div className="absolute inset-0 min-[768px]:hidden">
              <ProgressiveImage
                src={mobileMedia?.src || desktopMedia?.src}
                srcSet={mobileMedia?.srcSet || desktopMedia?.srcSet}
                sizes={mobileMedia?.sizes || '100vw'}
                blurSrc={mobileMedia?.placeholder || desktopMedia?.placeholder}
                alt={alt}
                width={768}
                height={960}
                priority
                kenBurns={!reduce}
                objectPosition="center"
              />
            </div>
            <div className="absolute inset-0 hidden min-[768px]:block">
              <ProgressiveImage
                src={desktopMedia?.src || mobileMedia?.src}
                srcSet={desktopMedia?.srcSet}
                sizes={desktopMedia?.sizes || '100vw'}
                blurSrc={desktopMedia?.placeholder}
                alt={alt}
                width={1600}
                height={900}
                priority
                kenBurns={!reduce}
                objectPosition="center"
              />
            </div>
          </>
        ) : (
          <div className="city-media-skeleton absolute inset-0 bg-[#1a2a38]" aria-hidden />
        )}
        <motion.div className="absolute inset-0 bg-[#071018]" style={{ opacity: dimOp }} />
        <div className="absolute inset-0 bg-linear-to-b from-[#071018]/40 via-transparent to-[#071018]/78" />
      </motion.div>

      <motion.div
        className="relative z-10 flex h-full min-w-0 flex-col px-4 pb-20 pt-[88px] min-[400px]:px-5 min-[768px]:px-8 min-[768px]:pb-8 min-[1200px]:justify-end min-[1200px]:px-10 min-[1200px]:pb-10 min-[1200px]:pt-[120px]"
        style={{ y: contentY, opacity: contentOp }}
      >
        <div className="grid min-w-0 items-end gap-8 min-[1200px]:grid-cols-[minmax(0,1fr)_minmax(0,400px)] min-[1200px]:gap-8">
          <div className="min-w-0 max-w-4xl">
            <motion.p
              initial={reduce ? false : { opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45, ease: EASE }}
              className="inline-flex max-w-full items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3 py-1.5 text-sm font-medium text-white/95 backdrop-blur-md"
            >
              {greeting.isNight ? <IconMoon className="h-4 w-4 shrink-0 text-city-sun" /> : <IconSun className="h-4 w-4 shrink-0 text-city-sun" />}
              <span className="truncate">
                {greeting.greeting}, vecino
                <span className="text-white/70">
                  {' '}
                  · <span className="min-[768px]:hidden">{greeting.shortDate}</span>
                  <span className="hidden min-[768px]:inline">{greeting.longDate}</span>
                </span>
              </span>
            </motion.p>
            <h1 className="mt-5 font-display text-[clamp(2.15rem,11vw,3.25rem)] font-bold leading-[0.92] tracking-[-0.045em] min-[768px]:text-[clamp(52px,8.4vw,120px)]">
              <span className="block overflow-hidden">
                <motion.span
                  className="block text-white"
                  initial={reduce ? false : { y: '110%' }}
                  animate={{ y: 0 }}
                  transition={{ duration: 0.7, ease: EASE, delay: 0.08 }}
                >
                  {line1}
                </motion.span>
              </span>
              <span className="block overflow-hidden">
                <motion.span
                  className="block text-city-blue-photo"
                  initial={reduce ? false : { y: '110%' }}
                  animate={{ y: 0 }}
                  transition={{ duration: 0.7, ease: EASE, delay: 0.16 }}
                >
                  {line2}
                </motion.span>
              </span>
            </h1>
          </div>
          <LiveNowPanel
            liveContent={live}
            events={events}
            loading={loading}
            className="w-full min-w-0 min-[1200px]:justify-self-end"
          />
        </div>
        <a
          href="#tu-barrio"
          className="absolute bottom-4 left-1/2 hidden -translate-x-1/2 flex-col items-center gap-1 text-[11px] font-semibold uppercase tracking-[0.16em] text-white/70 min-[1200px]:flex"
        >
          <span className="city-scroll-hint h-8 w-5 rounded-full border border-white/35">
            <span className="mx-auto mt-1.5 block h-1.5 w-1 rounded-full bg-white/80" />
          </span>
          <span className="sr-only">Seguir hacia el contenido</span>
        </a>
      </motion.div>
    </section>
  )
}
