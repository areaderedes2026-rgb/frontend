import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { NewsCoverMedia } from '../news/NewsCoverMedia.jsx'
import { ROUTES } from '../../utils/constants.js'

function excerptWords(text, maxWords = 18) {
  const value = String(text || '').trim()
  if (!value) return ''
  const words = value.split(/\s+/)
  if (words.length <= maxWords) return value
  return `${words.slice(0, maxWords).join(' ')}...`
}

function Chevron({ dir }) {
  return (
    <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" aria-hidden>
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
  const list = Array.isArray(items) ? items.filter((item) => item?.id) : []
  const total = list.length
  const current = total ? list[Math.min(index, total - 1)] : null

  useEffect(() => {
    if (!total) return
    setIndex((idx) => idx % total)
  }, [total])

  useEffect(() => {
    if (!autoplayEnabled || reducedMotion || paused || total < 2) return undefined
    const ms = Math.min(30, Math.max(4, Number(autoplaySeconds) || 7)) * 1000
    const timer = window.setInterval(() => {
      setIndex((idx) => (idx + 1) % total)
    }, ms)
    return () => window.clearInterval(timer)
  }, [autoplayEnabled, autoplaySeconds, paused, reducedMotion, total])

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
    if (Math.abs(dx) > 48) {
      swiped.current = true
      if (dx > 48) goTo(index - 1)
      else goTo(index + 1)
    }
  }

  if (loading && !current) {
    return (
      <div
        className="mx-auto w-full max-w-4xl overflow-hidden rounded-[1.75rem] border border-white/18 bg-white/12 shadow-[0_28px_80px_-36px_rgba(0,0,0,0.55)] backdrop-blur-xl"
        aria-busy="true"
        aria-label="Cargando noticias"
      >
        <div className="grid sm:grid-cols-[minmax(0,0.42fr)_minmax(0,1fr)]">
          <div className="aspect-16/10 animate-pulse bg-white/10 sm:aspect-auto sm:min-h-[15rem]" />
          <div className="space-y-3 p-5 sm:p-7">
            <div className="h-4 w-36 animate-pulse rounded-full bg-white/16" />
            <div className="h-8 w-5/6 animate-pulse rounded-xl bg-white/14" />
            <div className="h-4 w-full animate-pulse rounded-full bg-white/10" />
          </div>
        </div>
      </div>
    )
  }

  if (!current) return null

  const href = ROUTES.newsDetail(current.id)
  const CardTag = preview ? 'div' : Link
  const cardProps = preview ? {} : { to: href }

  return (
    <div className="relative mx-auto w-full max-w-4xl px-10 sm:px-14">
      {total > 1 ? (
        <>
          <button
            type="button"
            className="absolute left-0 top-1/2 z-20 grid h-10 w-10 -translate-y-1/2 place-items-center rounded-full border border-white/25 bg-black/25 text-white backdrop-blur-md transition hover:bg-black/45"
            onClick={() => goTo(index - 1)}
            aria-label="Noticia anterior"
          >
            <Chevron dir="prev" />
          </button>
          <button
            type="button"
            className="absolute right-0 top-1/2 z-20 grid h-10 w-10 -translate-y-1/2 place-items-center rounded-full border border-white/25 bg-black/25 text-white backdrop-blur-md transition hover:bg-black/45"
            onClick={() => goTo(index + 1)}
            aria-label="Noticia siguiente"
          >
            <Chevron dir="next" />
          </button>
        </>
      ) : null}

      <CardTag
        {...cardProps}
        className="group block overflow-hidden rounded-[1.75rem] border border-white/18 bg-white/[0.13] shadow-[0_28px_80px_-36px_rgba(0,0,0,0.55)] backdrop-blur-xl transition hover:border-white/28 hover:bg-white/[0.18] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
        onPointerDown={onPointerDown}
        onPointerUp={onPointerUp}
        onClick={(event) => {
          if (!swiped.current) return
          event.preventDefault()
          swiped.current = false
        }}
        aria-live="polite"
      >
        <article key={current.id} className="grid motion-safe:animate-[hero-fade_640ms_ease-out_both] sm:grid-cols-[minmax(0,0.42fr)_minmax(0,1fr)]">
          <NewsCoverMedia
            imageUrl={current.imageUrl}
            className="aspect-16/10 w-full sm:aspect-auto sm:min-h-[15.5rem] lg:min-h-[17rem]"
            imgClassName="transition-transform duration-700 group-hover:scale-[1.04]"
            loading="eager"
            iconScale="lg"
          />
          <div className="flex flex-col justify-center px-5 py-5 text-white sm:px-7 sm:py-6">
            <p className="inline-flex w-fit rounded-full border border-white/20 bg-white/10 px-3 py-1 text-[11px] font-bold uppercase tracking-[0.16em] text-white/90">
              Noticia destacada
            </p>
            <h2 className="mt-3 font-serif text-xl font-bold tracking-tight text-balance sm:text-2xl lg:text-[1.7rem] lg:leading-snug">
              {current.title}
            </h2>
            {current.summary ? (
              <p className="mt-2 line-clamp-3 text-sm leading-relaxed text-white/80 sm:text-[15px]">
                {excerptWords(current.summary, 22)}
              </p>
            ) : null}
            <span className="mt-5 inline-flex w-fit items-center gap-2 rounded-full border border-white/35 bg-white/10 px-4 py-2 text-sm font-semibold text-white transition group-hover:bg-white/18">
              Más información
              <span aria-hidden>›</span>
            </span>
          </div>
        </article>
      </CardTag>

      <div className="mt-4 flex flex-col items-center gap-3">
        {total > 1 ? (
          <div className="flex items-center justify-center gap-2">
            {list.map((item, idx) => (
              <button
                key={item.id}
                type="button"
                className={`h-2 rounded-full transition-all ${
                  idx === index ? 'w-7 bg-white' : 'w-2 bg-white/40 hover:bg-white/70'
                }`}
                onClick={() => goTo(idx)}
                aria-label={`Mostrar noticia ${idx + 1}`}
                aria-current={idx === index ? 'true' : undefined}
              />
            ))}
          </div>
        ) : null}
        {preview ? (
          <span className="text-xs font-semibold tracking-wide text-white/75">Ver todas las noticias</span>
        ) : (
          <Link
            to={ROUTES.news}
            className="text-xs font-semibold tracking-wide text-white/75 transition hover:text-white"
          >
            Ver todas las noticias
          </Link>
        )}
      </div>
    </div>
  )
}
