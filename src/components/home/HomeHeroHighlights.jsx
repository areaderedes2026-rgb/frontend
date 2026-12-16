import { Link } from 'react-router-dom'
import { resolveMediaUrl } from '../../utils/imageUrl.js'
import { HomeHeroIcon } from './HomeHeroIcons.jsx'

function resolveHref(href, fallback = '/') {
  const value = String(href || '').trim()
  if (!value) return fallback
  if (value.startsWith('#') || value.startsWith('http')) return value
  return value.startsWith('/') ? value : `/${value}`
}

function isExternalHref(href) {
  return String(href || '').startsWith('http')
}

function HighlightCircle({ item, preview = false }) {
  const href = resolveHref(item.href)
  const image = item.imageUrl ? resolveMediaUrl(item.imageUrl) || item.imageUrl : ''
  const className =
    'group flex w-[5.25rem] flex-col items-center text-center sm:w-[8.25rem]'

  const inner = (
    <>
      <span className="relative grid h-[5.25rem] w-[5.25rem] place-items-center overflow-hidden rounded-full border-[3px] border-white/85 bg-white/12 shadow-[0_16px_40px_-20px_rgba(0,0,0,0.55)] backdrop-blur-md transition duration-500 group-hover:border-white group-hover:shadow-[0_20px_48px_-18px_rgba(0,0,0,0.6)] sm:h-[8.25rem] sm:w-[8.25rem]">
        {image ? (
          <img src={image} alt="" className="absolute inset-0 h-full w-full object-cover transition duration-700 group-hover:scale-105" />
        ) : (
          <span className="absolute inset-0 bg-linear-to-b from-white/18 to-black/25" aria-hidden />
        )}
        {image ? <span className="absolute inset-0 bg-black/35" aria-hidden /> : null}
        <span className="relative z-10 text-white drop-shadow-[0_2px_8px_rgba(0,0,0,0.45)]">
          <HomeHeroIcon name={item.icon} className="h-7 w-7 sm:h-9 sm:w-9" />
        </span>
      </span>
      <span className="mt-2 text-[12px] font-semibold leading-tight text-white sm:mt-3 sm:text-sm">
        {item.title}
      </span>
      <span className="mt-1 h-px w-8 bg-white/70 transition group-hover:w-10" aria-hidden />
    </>
  )

  if (preview) {
    return <div className={className}>{inner}</div>
  }

  if (isExternalHref(href) || href.startsWith('#')) {
    return (
      <a
        href={href}
        target={isExternalHref(href) ? '_blank' : undefined}
        rel={isExternalHref(href) ? 'noreferrer' : undefined}
        className={className}
      >
        {inner}
      </a>
    )
  }

  return (
    <Link to={href} className={className}>
      {inner}
    </Link>
  )
}

export function HomeHeroHeadline({ content }) {
  const eyebrow = String(content?.eyebrow || '').trim()
  const title = String(content?.title || '').trim()
  if (!eyebrow && !title) return null

  return (
    <div className="mx-auto max-w-4xl px-2 text-center">
      {eyebrow ? (
        <p className="text-[11px] font-bold uppercase tracking-[0.22em] text-white/72 sm:text-xs">
          {eyebrow}
        </p>
      ) : null}
      {title ? (
        <h1 className="mt-1 font-serif text-[1.85rem] font-bold tracking-tight text-white text-balance sm:text-5xl lg:text-[3.35rem]">
          {title}
        </h1>
      ) : null}
    </div>
  )
}

export function HomeHeroHighlightCircles({ content, preview = false }) {
  const items = Array.isArray(content?.items) ? content.items : []
  if (!items.length) return null

  return (
    <div className="mx-auto flex max-w-4xl flex-wrap items-start justify-center gap-5 sm:gap-10">
      {items.map((item) => (
        <HighlightCircle key={item.id} item={item} preview={preview} />
      ))}
    </div>
  )
}

export function HomeHeroHighlights({ content, preview = false }) {
  const eyebrow = String(content?.eyebrow || '').trim()
  const title = String(content?.title || '').trim()
  const items = Array.isArray(content?.items) ? content.items : []
  if (!eyebrow && !title && !items.length) return null

  return (
    <div className="mx-auto max-w-4xl text-center">
      <HomeHeroHeadline content={content} />
      {items.length ? (
        <div className="mt-5 sm:mt-6">
          <HomeHeroHighlightCircles content={content} preview={preview} />
        </div>
      ) : null}
    </div>
  )
}
