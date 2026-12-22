import { useMemo } from 'react'
import { motion, useReducedMotion, useScroll, useTransform } from 'motion/react'
import { DEFAULT_HOME_HERO_CONTENT, getActiveHomeHeroSlides } from '../../data/homeHeroContent.js'
import { DEFAULT_HOME_LIVE_CONTENT, mergeHomeLiveContent } from '../../data/homeLiveContent.js'
import { getResponsiveMediaImage } from '../../utils/imageUrl.js'
import { useMediaQuery } from '../../hooks/useMediaQuery.js'
import { Container } from '../ui/Container.jsx'
import { getCityGreeting } from './cityGreeting.js'
import { IconMoon, IconSun } from './cityIcons.jsx'
import { LiveNowPanel } from './LiveNowPanel.jsx'
import { ProgressiveImage } from './ProgressiveImage.jsx'

const EASE = [0.22, 1, 0.36, 1]

export function CityHero({
  heroContent = DEFAULT_HOME_HERO_CONTENT,
  liveContent,
  events = [],
  /** Todavía no se sabe qué foto ni qué opacidad van: se muestra el fondo liso, nunca un valor provisorio. */
  pending = false,
  preview = false,
  previewDevice = 'desktop',
  className = '',
}) {
  const reduceMotion = useReducedMotion()
  const reduce = Boolean(reduceMotion || preview)
  const live = mergeHomeLiveContent(DEFAULT_HOME_LIVE_CONTENT, liveContent || {})
  const greeting = getCityGreeting()
  const slide = useMemo(() => getActiveHomeHeroSlides(heroContent)[0], [heroContent])
  const overlay = Math.min(0.9, Math.max(0, Number(slide?.overlayOpacity ?? 65) / 100))
  const narrow = useMediaQuery('(max-width: 767px)')
  const mobile = preview ? previewDevice === 'mobile' : narrow
  // En la vista "Celular" del panel la ventana es ancha: el diseño angosto se pide a mano.
  const compact = preview && mobile
  const imageUrl = pending
    ? ''
    : (mobile && String(slide?.mobileImageUrl || '').trim()) || String(slide?.imageUrl || '').trim()
  const media = imageUrl
    ? getResponsiveMediaImage(imageUrl, {
        // En celular la foto cubre una pantalla alta: hace falta más ancho que el de la pantalla.
        widths: mobile ? [640, 960, 1280, 1600] : [1024, 1280, 1600, 1920, 2560],
        fallbackWidth: mobile ? 960 : 1600,
        sizes: mobile && !slide?.mobileImageUrl ? '180vw' : '100vw',
      })
    : null

  const { scrollY } = useScroll()
  const still = preview || reduce
  const imgY = useTransform(scrollY, [0, 900], [0, still ? 0 : 120])
  const contentY = useTransform(scrollY, [0, 700], [0, still ? 0 : -40])
  const contentOp = useTransform(scrollY, [200, 700], [1, still ? 1 : 0.15])
  const dimOp = useTransform(scrollY, [0, 700], [0, still ? 0 : 0.3])

  const line1 = live.headlineLine1 || 'Trancas,'
  const line2 = live.headlineLine2 || 'tierra gaucha.'

  return (
    <section
      className={`relative flex min-w-0 flex-col overflow-hidden bg-[#0d1a26] text-white ${
        preview ? 'h-full min-h-0 rounded-[24px]' : 'min-h-svh'
      } ${className}`.trim()}
      aria-label="Inicio de Trancas"
    >
      <motion.div className="absolute inset-0" style={preview ? undefined : { y: imgY }}>
        {media?.src ? (
          <>
            <ProgressiveImage
              src={media.src}
              srcSet={media.srcSet}
              sizes={media.sizes}
              blurSrc={media.placeholder}
              alt={slide?.imageAlt || 'Trancas'}
              width={mobile ? 768 : 1600}
              height={mobile ? 960 : 900}
              priority
              kenBurns={!still}
            />
            {/* Si la opacidad cambió en el panel desde la última visita, acompaña suave en vez de saltar. */}
            <div
              className="absolute inset-0 bg-[#071018] transition-opacity duration-700"
              style={{ opacity: overlay }}
            />
            <motion.div className="absolute inset-0 bg-[#071018]" style={{ opacity: dimOp }} />
          </>
        ) : null}
        <div className="absolute inset-0 bg-linear-to-b from-[#071018]/45 via-transparent to-[#071018]/80" />
      </motion.div>

      <motion.div
        className={`relative z-10 flex min-w-0 flex-1 flex-col justify-end pt-24 ${
          preview ? 'pb-8' : 'pb-24 min-[1200px]:pb-40 min-[1200px]:pt-28'
        }`}
        style={preview ? undefined : { y: contentY, opacity: contentOp }}
      >
        <Container>
          <div
            className={`grid min-w-0 items-end gap-8 ${
              compact ? '' : 'min-[1200px]:grid-cols-[minmax(0,1fr)_minmax(0,400px)]'
            }`}
          >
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
              <h1
                className={`mt-4 font-display font-bold leading-[1.04] tracking-[-0.04em] ${
                  compact
                    ? 'text-[2.6rem]'
                    : 'text-[clamp(2.15rem,10.5vw,3.35rem)] min-[768px]:mt-5 min-[768px]:text-[clamp(48px,7.4vw,104px)]'
                }`}
              >
                <span className="block overflow-hidden pb-[0.12em]">
                  <motion.span
                    className="block text-white"
                    initial={reduce ? false : { y: '108%' }}
                    animate={{ y: 0 }}
                    transition={{ duration: 0.7, ease: EASE, delay: 0.08 }}
                  >
                    {line1}
                  </motion.span>
                </span>
                <span className="-mt-[0.18em] block overflow-hidden pb-[0.16em]">
                  <motion.span
                    className="block text-city-blue-photo"
                    initial={reduce ? false : { y: '108%' }}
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
              className="w-full min-w-0 min-[1200px]:justify-self-end"
            />
          </div>
        </Container>
        {preview ? null : (
          <a
            href="#noticias"
            className="absolute bottom-5 left-1/2 hidden -translate-x-1/2 flex-col items-center gap-1 text-[11px] font-semibold uppercase tracking-[0.16em] text-white/70 min-[1200px]:flex"
          >
            <span className="city-scroll-hint h-8 w-5 rounded-full border border-white/35">
              <span className="mx-auto mt-1.5 block h-1.5 w-1 rounded-full bg-white/80" />
            </span>
            <span className="sr-only">Seguir hacia el contenido</span>
          </a>
        )}
      </motion.div>
    </section>
  )
}
