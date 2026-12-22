import { useEffect, useMemo, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { NewsCoverMedia } from '../news/NewsCoverMedia.jsx'
import { ROUTES } from '../../utils/constants.js'
import { newsDetailPath } from '../../utils/newsUrls.js'

function excerptWords(text, maxWords = 14) {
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
        d={dir === 'prev' ? 'M14 5.5 8 12l6 6.5' : 'M10 5.5 16 12l-6 6.5'}
        stroke="currentColor"
        strokeWidth="1.35"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

const PAGE_QUERIES = [
  { query: '(min-width: 1536px)', size: 6 },
  { query: '(min-width: 1280px)', size: 5 },
  { query: '(min-width: 1024px)', size: 4 },
  { query: '(min-width: 768px)', size: 2 },
]

function pageSizeFromViewport() {
  if (typeof window === 'undefined') return 1
  const match = PAGE_QUERIES.find((item) => window.matchMedia(item.query).matches)
  return match?.size || 1
}

function useNewsPageSize() {
  const [pageSize, setPageSize] = useState(pageSizeFromViewport)

  useEffect(() => {
    const media = PAGE_QUERIES.map((item) => window.matchMedia(item.query))
    const update = () => setPageSize(pageSizeFromViewport())
    update()
    media.forEach((mq) => mq.addEventListener('change', update))
    return () => media.forEach((mq) => mq.removeEventListener('change', update))
  }, [])

  return pageSize
}

function windowItems(list, start, count) {
  if (!list.length || count <= 0) return []
  const n = Math.min(count, list.length)
  return Array.from({ length: n }, (_, i) => list[(start + i) % list.length])
}

function NewsCard({ item, preview, dense = false }) {
  const href = newsDetailPath(item)
  const Tag = preview ? 'div' : Link
  const props = preview ? {} : { to: href }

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
      <div className={`flex flex-1 flex-col text-white ${dense ? 'px-3 py-3' : 'px-4 py-3 sm:py-3.5'}`}>
        <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-white/60">
          Noticia
        </p>
        <h2 className={`mt-1 line-clamp-2 font-serif font-bold tracking-tight ${dense ? 'text-[0.95rem]' : 'text-[1.05rem] sm:text-base'}`}>
          {item.title}
        </h2>
        {item.summary && !dense ? (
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
  const single = pageSize === 1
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

  if (loading && !visible.length) {
    return (
      <div
        className={`mx-auto w-full ${single ? 'max-w-md' : 'max-w-none'}`}
        aria-busy="true"
        aria-label="Cargando noticias"
      >
        <div
          className="mx-auto grid w-fit max-w-full justify-center gap-3"
          style={{
            gridTemplateColumns: single
              ? 'minmax(0, 24rem)'
              : `repeat(${pageSize}, minmax(11rem, 17.5rem))`,
          }}
        >
          {Array.from({ length: pageSize }).map((_, i) => (
            <div key={i} className="overflow-hidden rounded-2xl border border-white/12 bg-white/10">
              <div className="aspect-[16/10] animate-pulse bg-white/10" />
              <div className="space-y-2 p-4">
                <div className="h-3 w-20 animate-pulse rounded-full bg-white/16" />
                <div className="h-4 w-4/5 animate-pulse rounded bg-white/14" />
              </div>
            </div>
          ))}
        </div>
      </div>
    )
  }

  if (!visible.length) return null

  const columnsStyle = {
    gridTemplateColumns: single
      ? 'minmax(0, 24rem)'
      : `repeat(${visible.length}, minmax(11rem, 17.5rem))`,
  }

  return (
    <div
      className="relative mx-auto w-full"
      onPointerDown={onPointerDown}
      onPointerUp={onPointerUp}
      onClickCapture={(event) => {
        if (!swiped.current) return
        event.preventDefault()
        event.stopPropagation()
        swiped.current = false
      }}
    >
      <div className={`relative mx-auto ${single ? 'max-w-md px-8' : 'w-fit max-w-full px-9'}`}>
      {canCycle ? (
        <>
          <button
            type="button"
            className="absolute left-0 top-1/2 z-20 -translate-y-1/2 p-2 text-white/55 transition hover:text-white"
            onClick={() => goTo(index - 1)}
            aria-label="Noticias anteriores"
          >
            <Chevron dir="prev" />
          </button>
          <button
            type="button"
            className="absolute right-0 top-1/2 z-20 -translate-y-1/2 p-2 text-white/55 transition hover:text-white"
            onClick={() => goTo(index + 1)}
            aria-label="Noticias siguientes"
          >
            <Chevron dir="next" />
          </button>
        </>
      ) : null}

      <div
        className="grid w-full items-stretch justify-center gap-3"
        style={columnsStyle}
        aria-live="polite"
      >
        {visible.map((item, i) => (
          <NewsCard
            key={`${item.id}-${i}`}
            item={item}
            preview={preview}
            dense={pageSize >= 5}
          />
        ))}
      </div>
      </div>

      <div className="mt-2.5 flex flex-col items-center gap-1.5 sm:mt-3">
        {canCycle ? (
          <div className="flex items-center justify-center gap-1.5">
            {list.map((item, idx) => (
              <button
                key={item.id}
                type="button"
                className={`h-1 rounded-full transition-all ${
                  idx === index ? 'w-4 bg-white' : 'w-1 bg-white/35 hover:bg-white/65'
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
