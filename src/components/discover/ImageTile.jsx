import { useEffect, useRef } from 'react'
import { Link } from 'react-router-dom'
import { getResponsiveMediaImage } from '../../utils/imageUrl.js'

function useTileParallax(rootRef) {
  useEffect(() => {
    const el = rootRef.current
    if (!el) return undefined
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (reduce) return undefined
    function onScroll() {
      const r = el.getBoundingClientRect()
      const vh = window.innerHeight || 1
      const py = ((r.top + r.height / 2 - vh / 2) / vh) * 22
      el.style.setProperty('--py', `${py.toFixed(1)}px`)
    }
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [rootRef])
}

export function ImageTile({
  href,
  title,
  subtitle,
  badge,
  imageUrl,
  focal = 'auto',
  size = 'hero',
  className = '',
}) {
  const rootRef = useRef(null)
  useTileParallax(rootRef)
  const media = imageUrl
    ? getResponsiveMediaImage(imageUrl, {
        widths: size === 'hero' ? [480, 768, 1024, 1400] : [480, 768, 1200],
        fallbackWidth: size === 'hero' ? 768 : 960,
        sizes: size === 'hero' ? '(min-width:1200px) 40vw, 100vw' : '(min-width:1200px) 55vw, 100vw',
        gravity: focal || 'auto',
      })
    : null
  const titleClass =
    size === 'hero'
      ? 'font-display text-[28px] font-bold leading-tight text-white min-[1200px]:text-[38px]'
      : 'font-display text-[24px] font-bold leading-tight text-white min-[1200px]:text-[30px]'

  return (
    <Link
      ref={rootRef}
      to={href}
      className={`discover-tile group relative block overflow-hidden rounded-[24px] min-[1200px]:rounded-[28px] ${className}`}
      aria-label={`${title}. ${subtitle || ''}`}
    >
      {media?.src ? (
        <img
          src={media.src}
          srcSet={media.srcSet || undefined}
          sizes={media.sizes}
          alt={title}
          className="discover-tile-img absolute inset-0 h-full w-full object-cover"
          loading="lazy"
        />
      ) : (
        <div className="absolute inset-0 bg-gradient-to-br from-slate-700 to-slate-900" />
      )}
      <span className="discover-tile-shade absolute inset-0 bg-gradient-to-t from-black/80 via-black/35 to-black/10" />
      <span className="absolute right-3 top-3 flex h-11 w-11 items-center justify-center rounded-full bg-white/20 text-white backdrop-blur-md ring-1 ring-white/30">
        <svg viewBox="0 0 24 24" className="discover-tile-arrow h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden>
          <path d="M5 12h14M13 6l6 6-6 6" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </span>
      <span className="absolute inset-x-0 bottom-0 p-5 min-[1200px]:p-7">
        {badge ? (
          <span className="mb-2 inline-flex rounded-full bg-white/15 px-3 py-1 text-[11px] font-bold uppercase tracking-[0.14em] text-white backdrop-blur-md">
            {badge}
          </span>
        ) : null}
        <span className={`block ${titleClass}`}>{title}</span>
        {subtitle ? <span className="discover-tile-copy mt-1 block max-w-[36ch] text-[14px] leading-snug text-white/85">{subtitle}</span> : null}
      </span>
    </Link>
  )
}
