import { useCallback, useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { Link } from 'react-router-dom'
import { getResponsiveMediaImage } from '../../utils/imageUrl.js'
import { newsDetailPath } from '../../utils/newsUrls.js'
import { IconClose } from './cityIcons.jsx'
import { CategoryBadge } from './CategoryBadge.jsx'

const DURATION_MS = 6000

export function StoryViewer({ items = [], category, onClose }) {
  const [index, setIndex] = useState(0)
  const [progress, setProgress] = useState(0)
  const [paused, setPaused] = useState(false)
  const closeRef = useRef(null)
  const pauseRef = useRef(null)
  const startY = useRef(null)
  const reduced =
    typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches
  const current = items[index]
  const media = current?.imageUrl
    ? getResponsiveMediaImage(current.imageUrl, {
        widths: [640, 960, 1280],
        fallbackWidth: 960,
        sizes: '100vw',
        gravity: 'north',
      })
    : null

  const go = useCallback(
    (dir) => {
      setIndex((i) => {
        const next = i + dir
        if (next < 0) return 0
        if (next >= items.length) {
          onClose?.()
          return i
        }
        return next
      })
      setProgress(0)
    },
    [items.length, onClose],
  )

  useEffect(() => {
    setPaused(reduced)
  }, [reduced])

  useEffect(() => {
    closeRef.current?.focus()
  }, [])

  useEffect(() => {
    document.body.style.overflow = 'hidden'
    return () => {
      document.body.style.overflow = ''
    }
  }, [])

  useEffect(() => {
    if (paused || reduced || !items.length) return undefined
    const started = Date.now()
    let frame
    const tick = () => {
      const p = Math.min(1, (Date.now() - started) / DURATION_MS)
      setProgress(p)
      if (p >= 1) {
        go(1)
        return
      }
      frame = window.requestAnimationFrame(tick)
    }
    frame = window.requestAnimationFrame(tick)
    return () => window.cancelAnimationFrame(frame)
  }, [go, index, items.length, paused, reduced])

  useEffect(() => {
    function onKey(e) {
      if (e.key === 'Escape') onClose?.()
      if (e.key === 'ArrowRight') go(1)
      if (e.key === 'ArrowLeft') go(-1)
      if (e.key === ' ') {
        e.preventDefault()
        setPaused((v) => !v)
      }
      if (e.key === 'Tab') {
        e.preventDefault()
        const active = document.activeElement
        if (active === closeRef.current) pauseRef.current?.focus()
        else closeRef.current?.focus()
      }
    }
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [go, onClose])

  if (!current || typeof document === 'undefined') return null

  return createPortal(
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`Historias de ${category}`}
      className="fixed inset-0 z-[100] flex items-center justify-center bg-[#071018]"
      onTouchStart={(e) => {
        startY.current = e.touches[0].clientY
      }}
      onTouchEnd={(e) => {
        const y = e.changedTouches[0]?.clientY
        if (startY.current != null && y - startY.current > 90) onClose?.()
        startY.current = null
      }}
    >
      {media?.src ? (
        <img
          src={media.src}
          srcSet={media.srcSet || undefined}
          alt=""
          className="absolute inset-0 h-full w-full object-cover object-top opacity-80"
        />
      ) : null}
      <div className="absolute inset-0 bg-[#071018]/35" />

      <button
        type="button"
        className="absolute inset-y-0 left-0 z-10 w-[38%] cursor-w-resize bg-transparent"
        aria-label="Nota anterior"
        onClick={() => go(-1)}
      />
      <button
        type="button"
        className="absolute inset-y-0 right-0 z-10 w-[38%] cursor-e-resize bg-transparent"
        aria-label="Nota siguiente"
        onClick={() => go(1)}
      />

      <div className="relative z-20 flex h-full w-full max-w-lg flex-col px-4 pb-[max(1.5rem,env(safe-area-inset-bottom))] pt-[max(0.75rem,env(safe-area-inset-top))] pointer-events-none">
        <div className="flex gap-1">
          {items.map((item, i) => (
            <span key={item.id} className="h-1 flex-1 overflow-hidden rounded-full bg-white/30">
              <span
                className="block h-full rounded-full bg-white"
                style={{
                  width: i < index ? '100%' : i === index ? `${Math.round(progress * 100)}%` : '0%',
                }}
              />
            </span>
          ))}
        </div>
        <div className="mt-3 flex items-center justify-between gap-2 pointer-events-auto">
          <CategoryBadge category={category || current.category} variant="featured" />
          <div className="flex items-center gap-1">
            <button
              ref={pauseRef}
              type="button"
              className="inline-flex h-11 min-w-11 items-center justify-center rounded-full bg-black/35 px-3 text-sm font-semibold text-white"
              onClick={() => setPaused((v) => !v)}
              aria-pressed={paused}
            >
              {paused ? 'Reanudar' : 'Pausa'}
            </button>
            <button
              ref={closeRef}
              type="button"
              className="inline-flex h-11 w-11 items-center justify-center rounded-full bg-black/35 text-white"
              aria-label="Cerrar historias"
              onClick={onClose}
            >
              <IconClose />
            </button>
          </div>
        </div>
        <div className="mt-auto pb-6 pointer-events-auto">
          <h3 className="font-display text-3xl font-bold leading-tight text-white">{current.title}</h3>
          <Link
            to={newsDetailPath(current)}
            className="mt-4 inline-flex h-12 items-center rounded-full bg-white px-5 text-sm font-semibold text-city-ink"
          >
            Leer nota
          </Link>
        </div>
      </div>
    </div>,
    document.body,
  )
}
