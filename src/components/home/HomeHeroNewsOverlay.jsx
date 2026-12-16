import { useEffect, useMemo, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { NewsCoverMedia } from '../news/NewsCoverMedia.jsx'
import { ROUTES } from '../../utils/constants.js'

function excerptWords(text, maxWords = 14) {
  const value = String(text || '').trim()
  if (!value) return ''
  const words = value.split(/\s+/)
  if (words.length <= maxWords) return value
  return `${words.slice(0, maxWords).join(' ')}...`
}

function Chevron({ dir }) {
  return (
    <svg viewBox="0 0 24 24" className="h-4 w-4 sm:h-5 sm:w-5" fill="none" aria-hidden>
      <path
        d={dir === 'prev' ? 'M15 6 9 12l6 6' : 'M9 6l6 6-6 6'}
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

function useNewsPageSize() {
  const [pageSize, setPageSize] = useState(() => {
    if (typeof window === 'undefined') return 1
    if (window.matchMedia('(min-width: 1024px)').matches) return 3
    if (window.matchMedia('(min-width: 768px)').matches) return 2
    return 1
  })

  useEffect(() => {
    const md = window.matchMedia('(min-width: 768px)')
    const lg = window.matchMedia('(min-width: 1024px)')
    const update = () => setPageSize(lg.matches ? 3 : md.matches ? 2 : 1)
    update()
    md.addEventListener('change', update)
    lg.addEventListener('change', update)
    return () => {
      md.removeEventListener('change', update)
      lg.removeEventListener('change', update)
    }
  }, [])

  return pageSize
}

function windowItems(list, start, count) {
  if (!list.length || count <= 0) return []
  const n = Math.min(count, list.length)
  return Array.from({ length: n }, (_, i) => list[(start + i) % list.length])
}

function NewsCard({ item, preview, compact }) {
  const href = ROUTES.newsDetail(item.id)
  const Tag = preview ? 'div' : Link
  const props = preview ? {} : { to: href }

  if (compact) {
    return (
      <Tag
        {...props}
        className="group flex min-h-[4.75rem] overflow-hidden rounded-2xl border border-white/16 bg-white/[0.12] backdrop-blur-xl transition hover:border-white/28 hover:bg-white/[0.18] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
      >
        <NewsCoverMedia
          imageUrl={item.imageUrl}
          className="h-[4.75rem] w-[4.75rem] shrink-0 bg-white/10 sm:h-[5.25rem] sm:w-[5.25rem]"
          imgClassName="transition-transform duration-500 group-hover:scale-[1.04]"
          loading="eager"
          iconScale="sm"
        />
        <div className="flex min-w-0 flex-1 items-center gap-2 px-3 py-2">
          <div className="min-w-0 flex-1">
            <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-white/60">
              Noticia
            </p>
            <h2 className="mt-0.5 line-clamp-2 text-[15px] font-semibold leading-snug tracking-tight text-white">
              {item.title}
            </h2>
          </div>
          <span className="shrink-0 text-lg leading-none text-white/70" aria-hidden>
            ›
          </span>
        </div>
      </Tag>
    )
  }

  return (
    <Tag
      {...props}
      className="group flex h-full flex-col overflow-hidden rounded-2xl border border-white/16 bg-white/[0.12] backdrop-blur-xl transition hover:-translate-y-0.5 hover:border-white/28 hover:bg-white/[0.18] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
    >
      <NewsCoverMedia
        imageUrl={item.imageUrl}
        className="aspect-[16/10] w-full bg-white/10"
        imgClassName="transition-transform duration-700 group-hover:scale-[1.04]"
        loading="eager"
        iconScale="md"
      />
      <div className="flex flex-1 flex-col px-4 py-3.5 text-white">
        <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-white/60">
          Noticia
        </p>
        <h2 className="mt-1 line-clamp-2 font-serif text-base font-bold tracking-tight sm:text-[1.05rem]">
          {item.title}
        </h2>
        {item.summary ? (
          <p className="mt-1.5 line-clamp-2 text-sm leading-relaxed text-white/75">
            {excerptWords(item.summary, 16)}
          </p>
        ) : null}
        <span className="mt-auto pt-3 text-xs font-semibold tracking-wide text-white/85">
          Más información <span aria-hidden>›</span>
        </span>
      </div>
    </Tag>
  )
}

export function HomeHeroNewsOverlay({
  items = [],
  loading = false,
  autoplayEnabled = true,
  autoplaySeconds = 7,
  reducedMotion = false,
  paused = false,
  preview = false,
}) {
  const [index, setIndex] = useState(0)
  const pointerX = useRef(null)
  const swiped = useRef(false)
  const pageSize = useNewsPageSize()
  const compact = pageSize === 1
  const list = useMemo(
    () => (Array.isArray(items) ? items.filter((item) => item?.id) : []),
    [items],
  )
  const total = list.length
  const visible = windowItems(list, index, pageSize)
  const canCycle = total > pageSize

  useEffect(() => {
    if (!total) return
    setIndex((idx) => idx % total)
  }, [total])

  useEffect(() => {
    if (!autoplayEnabled || reducedMotion || paused || !canCycle) return undefined
    const ms = Math.min(30, Math.max(4, Number(autoplaySeconds) || 7)) * 1000
    const timer = window.setInterval(() => {
      setIndex((idx) => (idx + 1) % total)
    }, ms)
    return () => window.clearInterval(timer)
  }, [autoplayEnabled, autoplaySeconds, canCycle, paused, reducedMotion, total])

  function goTo(next) {
    if (!total) return
    setIndex((next + total) % total)
  }

  function onPointerDown(event) {
    pointerX.current = event.clientX
  }

  function onPointerUp(event) {
    if (pointerX.current == null) return
    const dx = event.clientX - pointerX.current
    pointerX.current = null
    if (Math.abs(dx) > 40) {
      swiped.current = true
      if (dx > 40) goTo(index - 1)
      else goTo(index + 1)
    }
  }

  const gridClass =
    pageSize >= 3 ? 'grid-cols-3' : pageSize === 2 ? 'grid-cols-2' : 'grid-cols-1'

  if (loading && !visible.length) {
    return (
      <div
        className={`mx-auto w-full ${compact ? 'max-w-xl' : 'max-w-6xl'}`}
        aria-busy="true"
        aria-label="Cargando noticias"
      >
        <div className={`grid gap-3 ${gridClass}`}>
          {Array.from({ length: pageSize }).map((_, i) => (
            <div
              key={i}
              className={
                compact
                  ? 'h-[4.75rem] animate-pulse rounded-2xl bg-white/12'
                  : 'overflow-hidden rounded-2xl border border-white/12 bg-white/10'
              }
            >
              {compact ? null : (
                <>
                  <div className="aspect-[16/10] animate-pulse bg-white/10" />
                  <div className="space-y-2 p-4">
                    <div className="h-3 w-20 animate-pulse rounded-full bg-white/16" />
                    <div className="h-4 w-4/5 animate-pulse rounded bg-white/14" />
                  </div>
                </>
              )}
            </div>
          ))}
        </div>
      </div>
    )
  }

  if (!visible.length) return null

  return (
    <div
      className={`relative mx-auto w-full ${compact ? 'max-w-xl px-8' : 'max-w-6xl md:px-12'}`}
      onPointerDown={onPointerDown}
      onPointerUp={onPointerUp}
      onClickCapture={(event) => {
        if (!swiped.current) return
        event.preventDefault()
        event.stopPropagation()
        swiped.current = false
      }}
    >
      {canCycle ? (
        <>
          <button
            type="button"
            className="absolute left-0 top-1/2 z-20 grid h-8 w-8 -translate-y-1/2 place-items-center rounded-full border border-white/25 bg-black/30 text-white backdrop-blur-md transition hover:bg-black/45 sm:h-10 sm:w-10"
            onClick={() => goTo(index - 1)}
            aria-label="Noticias anteriores"
          >
            <Chevron dir="prev" />
          </button>
          <button
            type="button"
            className="absolute right-0 top-1/2 z-20 grid h-8 w-8 -translate-y-1/2 place-items-center rounded-full border border-white/25 bg-black/30 text-white backdrop-blur-md transition hover:bg-black/45 sm:h-10 sm:w-10"
            onClick={() => goTo(index + 1)}
            aria-label="Noticias siguientes"
          >
            <Chevron dir="next" />
          </button>
        </>
      ) : null}

      <div className={`grid items-stretch gap-3 lg:gap-4 ${gridClass}`} aria-live="polite">
        {visible.map((item, i) => (
          <NewsCard key={`${item.id}-${i}`} item={item} preview={preview} compact={compact} />
        ))}
      </div>

      <div className="mt-2.5 flex flex-col items-center gap-1.5 sm:mt-3">
        {canCycle ? (
          <div className="flex items-center justify-center gap-1.5">
            {list.map((item, idx) => (
              <button
                key={item.id}
                type="button"
                className={`h-1.5 rounded-full transition-all ${
                  idx === index ? 'w-5 bg-white' : 'w-1.5 bg-white/40 hover:bg-white/70'
                }`}
                onClick={() => goTo(idx)}
                aria-label={`Mostrar noticia ${idx + 1}`}
                aria-current={idx === index ? 'true' : undefined}
              />
            ))}
          </div>
        ) : null}
        {preview ? (
          <span className="text-[11px] font-semibold tracking-wide text-white/70">
            Ver todas las noticias
          </span>
        ) : (
          <Link
            to={ROUTES.news}
            className="text-[11px] font-semibold tracking-wide text-white/70 transition hover:text-white"
          >
            Ver todas las noticias
          </Link>
        )}
      </div>
    </div>
  )
}
