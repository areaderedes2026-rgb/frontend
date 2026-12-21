import { useCallback, useEffect, useRef, useState } from 'react'
import { IconPause, IconPlay } from './cityIcons.jsx'

export function RadioPlayer({ radio, compact = false }) {
  const audioRef = useRef(null)
  const [playing, setPlaying] = useState(false)
  const [error, setError] = useState('')
  const streamUrl = String(radio?.streamUrl || '').trim()
  const pageUrl = String(radio?.pageUrl || '').trim()
  const canStream = /^https?:\/\//i.test(streamUrl)

  useEffect(() => {
    return () => {
      const el = audioRef.current
      if (el) {
        el.pause()
        el.src = ''
      }
    }
  }, [])

  const toggle = useCallback(() => {
    setError('')
    if (!canStream) {
      if (pageUrl) window.open(pageUrl, '_blank', 'noopener,noreferrer')
      return
    }
    const el = audioRef.current
    if (!el) return
    if (playing) {
      el.pause()
      setPlaying(false)
      return
    }
    el.src = streamUrl
    const playPromise = el.play()
    if (playPromise && typeof playPromise.then === 'function') {
      playPromise
        .then(() => setPlaying(true))
        .catch(() => {
          setPlaying(false)
          setError('No se pudo reproducir el stream.')
        })
    } else {
      setPlaying(true)
    }
  }, [canStream, pageUrl, playing, streamUrl])

  return (
    <div className={`flex items-center gap-3 ${compact ? 'py-1' : ''}`}>
      {canStream ? (
        <audio
          ref={audioRef}
          preload="none"
          onEnded={() => setPlaying(false)}
          onPause={() => setPlaying(false)}
          onPlaying={() => setPlaying(true)}
        />
      ) : null}
      <button
        type="button"
        onClick={toggle}
        aria-label={
          canStream
            ? playing
              ? 'Pausar radio municipal'
              : 'Reproducir radio municipal'
            : pageUrl
              ? 'Abrir página de la radio municipal'
              : 'Radio municipal (stream no configurado)'
        }
        className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-white text-city-ink shadow-sm transition hover:scale-[1.03] focus:outline-none focus-visible:ring-2 focus-visible:ring-sky-300"
      >
        {playing ? <IconPause className="h-4 w-4" /> : <IconPlay className="ml-0.5 h-4 w-4" />}
      </button>
      <div className="min-w-0 flex-1">
        <p className="truncate text-sm font-semibold text-white">{radio?.label}</p>
        <p className="truncate text-xs text-white/70">{error || radio?.subtitle || 'En vivo'}</p>
      </div>
      <div className="flex h-6 items-end gap-[3px]" aria-hidden>
        {[0, 1, 2, 3, 4].map((i) => (
          <span
            key={i}
            className={`city-eq-bar w-[3px] rounded-full bg-sky-200 ${playing ? '' : 'opacity-50'}`}
            style={{
              height: `${10 + (i % 3) * 5}px`,
              animationDelay: `${i * 0.12}s`,
              animationPlayState: playing ? 'running' : 'paused',
            }}
          />
        ))}
      </div>
    </div>
  )
}
