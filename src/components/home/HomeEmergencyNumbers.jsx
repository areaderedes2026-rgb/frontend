import { useMemo } from 'react'
import { Container } from '../ui/Container.jsx'
import { RevealOnScroll } from './RevealOnScroll.jsx'
import {
  DEFAULT_HOME_EMERGENCY_CONTENT,
  HOME_EMERGENCY_DEFAULT_IMAGE,
  getActiveEmergencyNumbers,
  mergeHomeEmergencyContent,
} from '../../data/homeEmergencyContent.js'
import { heroOverlayGradientStyle } from '../../utils/heroOverlay.js'
import { resolveMediaUrl } from '../../utils/imageUrl.js'
import {
  SectionTopWave,
  SECTION_WAVE_EXTEND_CLASS,
  SECTION_WAVE_OVERLAP_CLASS,
  getSectionImageWaveMaskStyle,
  usesImageWaveEdge,
} from './SectionTopWave.jsx'

function iconKind(item) {
  const hay = `${item?.id || ''} ${item?.label || ''} ${item?.description || ''}`.toLowerCase()
  if (/polic|911/.test(hay)) return 'police'
  if (/bomb|fuego|incendio|100/.test(hay)) return 'fire'
  if (/m[eé]dic|salud|misma|sam|107/.test(hay)) return 'medical'
  if (/defensa|civil|103|riesgo/.test(hay)) return 'civil'
  return 'phone'
}

function EmergencyGlyph({ kind, className = 'h-6 w-6' }) {
  const common = { viewBox: '0 0 24 24', className, fill: 'none', 'aria-hidden': true }

  if (kind === 'police') {
    return (
      <svg {...common}>
        <path
          d="M12 3.5 19.5 7v4.2c0 4.4-3.1 7.7-7.5 9.1-4.4-1.4-7.5-4.7-7.5-9.1V7L12 3.5Z"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinejoin="round"
        />
        <path d="M12 8.2v4.4M10 10.4h4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
      </svg>
    )
  }

  if (kind === 'fire') {
    return (
      <svg {...common}>
        <path
          d="M12 20c3.3 0 5.6-2.3 5.6-5.6 0-3.6-2.6-5.6-4.4-7.8-.4-.5-1.2-.2-1.2.5 0 1.5-.7 2.5-1.6 3.3C9.8 7.8 8.4 6 7.2 4.6c-.4-.4-1 .1-.9.6 1.1 4.2-1.4 6.3-1.4 8.6C4.9 17.7 8.2 20 12 20Z"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinejoin="round"
        />
      </svg>
    )
  }

  if (kind === 'medical') {
    return (
      <svg {...common}>
        <path
          d="M9 4.5h6v4h4v7h-4v4H9v-4H5v-7h4V4.5Z"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinejoin="round"
        />
      </svg>
    )
  }

  if (kind === 'civil') {
    return (
      <svg {...common}>
        <path
          d="M12 4.5 20.5 19H3.5L12 4.5Z"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinejoin="round"
        />
        <path d="M12 10v4.2M12 16.8h.01" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
      </svg>
    )
  }

  return (
    <svg {...common}>
      <path
        d="M7 4.5h2.2l.8 3.2-1.4 1.1a12.2 12.2 0 0 0 6.6 6.6l1.1-1.4 3.2.8V19a1.5 1.5 0 0 1-1.5 1.5A14 14 0 0 1 5.5 6 1.5 1.5 0 0 1 7 4.5Z"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinejoin="round"
      />
    </svg>
  )
}

function telHref(phone) {
  const digits = String(phone || '').replace(/[^\d+]/g, '')
  return digits ? `tel:${digits}` : null
}

function EmergencyBackdrop({ imageUrl, overlayOpacity, imageWave = false }) {
  const waveMaskStyle = useMemo(
    () => (imageWave ? getSectionImageWaveMaskStyle() : undefined),
    [imageWave],
  )

  return (
    <div
      className={`absolute inset-x-0 bottom-0 z-0 overflow-hidden ${imageWave ? SECTION_WAVE_EXTEND_CLASS : 'inset-y-0'}`}
      style={waveMaskStyle}
      aria-hidden
    >
      <img
        src={imageUrl}
        alt=""
        className="absolute inset-0 h-full w-full object-cover object-center"
        loading="lazy"
        decoding="async"
      />
      <div
        className="pointer-events-none absolute inset-0"
        style={heroOverlayGradientStyle(overlayOpacity, 65)}
      />
    </div>
  )
}

function EmergencySkeleton({ previousTone = 'light' }) {
  const imageWave = usesImageWaveEdge('accent', previousTone)

  return (
    <section
      className={`relative isolate overflow-visible border-b border-white/10 bg-[#171b22] py-14 text-white sm:py-16 ${
        imageWave ? `${SECTION_WAVE_OVERLAP_CLASS} z-1` : 'mt-4 sm:mt-6'
      }`}
    >
      {!imageWave ? <SectionTopWave tone="accent" previousTone={previousTone} /> : null}
      <Container className="relative z-10">
        <div className="mx-auto max-w-2xl text-center">
          <div className="mx-auto h-3 w-28 animate-pulse rounded-full bg-white/10" />
          <div className="mx-auto mt-4 h-10 w-64 animate-pulse rounded-lg bg-white/10" />
        </div>
        <div className="mt-10 flex flex-wrap justify-center gap-4">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="h-56 w-full max-w-[17.5rem] animate-pulse rounded-2xl bg-white/8" />
          ))}
        </div>
      </Container>
    </section>
  )
}

function EmergencyCard({ item, index }) {
  const href = telHref(item.phone)
  const kind = iconKind(item)
  const CardTag = href ? 'a' : 'article'
  const cardProps = href
    ? { href, 'aria-label': `Llamar a ${item.label}: ${item.phone}` }
    : {}

  return (
    <RevealOnScroll
      variant="slow"
      delayMs={index * 70}
      className="h-full w-full sm:w-[calc(50%-0.5rem)] xl:w-[17.5rem]"
    >
      <CardTag
        {...cardProps}
        className="group relative flex h-full flex-col items-center overflow-hidden rounded-2xl border border-white/16 bg-white/[0.12] px-5 py-6 text-center shadow-[0_22px_60px_-36px_rgba(0,0,0,0.55)] backdrop-blur-xl transition duration-500 hover:-translate-y-1 hover:border-white/28 hover:bg-white/[0.18] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white sm:px-6 sm:py-7"
      >
        <span
          className="relative grid h-[4.25rem] w-[4.25rem] place-items-center rounded-full border-[2.5px] border-white/70 bg-white/10 text-white transition duration-500 group-hover:border-white sm:h-[4.75rem] sm:w-[4.75rem]"
        >
          <span className="animate-emergency-pulse absolute inset-0 rounded-full" aria-hidden />
          <EmergencyGlyph kind={kind} className="relative z-10 h-6 w-6 sm:h-7 sm:w-7" />
        </span>

        <p className="mt-4 text-[10px] font-semibold uppercase tracking-[0.16em] text-white/65">
          {item.label || 'Contacto'}
        </p>
        <p className="mt-1.5 font-serif text-[2.15rem] font-bold leading-none tracking-tight text-white tabular-nums sm:text-[2.45rem]">
          {item.phone || '—'}
        </p>
        {item.description ? (
          <p className="mt-2 line-clamp-2 min-h-[2.5rem] text-sm leading-relaxed text-white/75">
            {item.description}
          </p>
        ) : (
          <span className="min-h-[2.5rem]" />
        )}
        {href ? (
          <span className="mt-4 text-xs font-semibold tracking-wide text-white/85 transition group-hover:text-white">
            Llamar <span aria-hidden>›</span>
          </span>
        ) : null}
      </CardTag>
    </RevealOnScroll>
  )
}

export function HomeEmergencyNumbers({ content, loading = false, previousTone = 'light' }) {
  const merged = useMemo(
    () => mergeHomeEmergencyContent(DEFAULT_HOME_EMERGENCY_CONTENT, content || {}),
    [content],
  )
  const numbers = useMemo(() => getActiveEmergencyNumbers(merged), [merged])
  const imageWave = usesImageWaveEdge('accent', previousTone)

  if (loading) return <EmergencySkeleton previousTone={previousTone} />
  if (numbers.length === 0) return null

  const imageUrl =
    resolveMediaUrl(merged.imageUrl?.trim() || HOME_EMERGENCY_DEFAULT_IMAGE) ||
    HOME_EMERGENCY_DEFAULT_IMAGE

  return (
    <section
      className={`relative isolate overflow-visible border-b border-white/10 bg-[#171b22] py-14 text-white sm:py-16 lg:py-20 ${
        imageWave ? `${SECTION_WAVE_OVERLAP_CLASS} z-1` : 'mt-4 sm:mt-6'
      }`}
      aria-labelledby="titulo-emergencias-inicio"
    >
      {!imageWave ? <SectionTopWave tone="accent" previousTone={previousTone} /> : null}

      <EmergencyBackdrop
        imageUrl={imageUrl}
        overlayOpacity={merged.overlayOpacity}
        imageWave={imageWave}
      />

      <Container className="relative z-10">
        <RevealOnScroll variant="slow">
          <div className="mx-auto max-w-3xl text-center">
            {merged.showEyebrow !== false && merged.eyebrow ? (
              <p className="text-[11px] font-bold uppercase tracking-[0.22em] text-white/72 sm:text-xs">
                {merged.eyebrow}
              </p>
            ) : null}
            {merged.showTitle !== false && merged.title ? (
              <h2
                id="titulo-emergencias-inicio"
                className="mt-2 font-serif text-3xl font-bold tracking-tight text-white text-balance sm:text-4xl lg:text-[2.75rem]"
              >
                {merged.title}
              </h2>
            ) : (
              <h2 id="titulo-emergencias-inicio" className="sr-only">
                Números de emergencia
              </h2>
            )}
            {merged.showSubtitle !== false && merged.subtitle ? (
              <p className="mx-auto mt-3 max-w-2xl text-sm leading-relaxed text-white/78 sm:text-base">
                {merged.subtitle}
              </p>
            ) : null}
          </div>
        </RevealOnScroll>

        <div className="mx-auto mt-10 flex w-full max-w-[76rem] flex-wrap justify-center gap-3 sm:mt-12 sm:gap-4">
          {numbers.map((item, index) => (
            <EmergencyCard key={item.id || index} item={item} index={index} />
          ))}
        </div>
      </Container>
    </section>
  )
}
