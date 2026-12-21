import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { RADIO_CONFIG } from '../data/radioConfig.js'
import { DEFAULT_HOME_LIVE_CONTENT, mergeHomeLiveContent } from '../data/homeLiveContent.js'
import { fetchHomeLiveContent } from '../services/homeLiveService.js'
import { RadioContext } from './radioContext.js'

function liveSrc(url) {
  const base = String(url || '').trim()
  if (!base) return ''
  const join = base.includes('?') ? '&' : '?'
  return `${base}${join}t=${Date.now()}`
}

export function RadioProvider({ children }) {
  const audioRef = useRef(null)
  const retryRef = useRef(0)
  const retryTimer = useRef(0)
  const hadSession = useRef(false)
  const modeRef = useRef('idle')
  const [meta, setMeta] = useState({
    label: RADIO_CONFIG.label,
    subtitle: 'En vivo',
    streamUrl: RADIO_CONFIG.streamUrl,
    pageUrl: RADIO_CONFIG.pageUrl,
    artwork: RADIO_CONFIG.artwork,
  })
  const [status, setStatus] = useState('idle')
  const [error, setError] = useState('')
  const [volume, setVolumeState] = useState(1)
  const [visible, setVisible] = useState(false)

  useEffect(() => {
    let cancelled = false
    fetchHomeLiveContent()
      .then((remote) => {
        if (cancelled) return
        const live = mergeHomeLiveContent(DEFAULT_HOME_LIVE_CONTENT, remote || {})
        const radio = live.radio || {}
        setMeta({
          label: radio.label || RADIO_CONFIG.label,
          subtitle: radio.subtitle || 'En vivo',
          streamUrl: radio.streamUrl || RADIO_CONFIG.streamUrl,
          pageUrl: radio.pageUrl || RADIO_CONFIG.pageUrl,
          artwork: RADIO_CONFIG.artwork,
        })
      })
      .catch(() => {})
    return () => {
      cancelled = true
    }
  }, [])

  const release = useCallback(() => {
    const el = audioRef.current
    if (!el) return
    el.pause()
    el.removeAttribute('src')
    el.src = ''
    el.load()
  }, [])

  const applyMediaSession = useCallback(
    (playing) => {
      if (typeof navigator === 'undefined' || !('mediaSession' in navigator)) return
      navigator.mediaSession.metadata = new window.MediaMetadata({
        title: meta.label || RADIO_CONFIG.label,
        artist: RADIO_CONFIG.artist,
        album: 'Radio municipal',
        artwork: [{ src: meta.artwork || RADIO_CONFIG.artwork, sizes: '192x192', type: 'image/png' }],
      })
      navigator.mediaSession.playbackState = playing ? 'playing' : 'paused'
    },
    [meta.artwork, meta.label],
  )

  const connect = useCallback(async () => {
    const el = audioRef.current
    const streamUrl = meta.streamUrl
    if (!el || !streamUrl) {
      if (meta.pageUrl) window.open(meta.pageUrl, '_blank', 'noopener,noreferrer')
      return
    }
    setError('')
    setStatus('connecting')
    setVisible(true)
    hadSession.current = true
    modeRef.current = 'playing'
    release()
    el.volume = volume
    el.src = liveSrc(streamUrl)
    try {
      await el.play()
      retryRef.current = 0
      setStatus('playing')
      applyMediaSession(true)
    } catch {
      setStatus('error')
      setError('No pudimos conectar con la radio')
    }
  }, [applyMediaSession, meta.pageUrl, meta.streamUrl, release, volume])

  const pause = useCallback(() => {
    window.clearTimeout(retryTimer.current)
    modeRef.current = 'paused'
    release()
    setStatus('paused')
    applyMediaSession(false)
  }, [applyMediaSession, release])

  const stop = useCallback(() => {
    window.clearTimeout(retryTimer.current)
    retryRef.current = 0
    modeRef.current = 'idle'
    release()
    setStatus('idle')
    setVisible(false)
    setError('')
    hadSession.current = false
    applyMediaSession(false)
  }, [applyMediaSession, release])

  const retry = useCallback(() => {
    retryRef.current = 0
    void connect()
  }, [connect])

  const toggle = useCallback(() => {
    if (status === 'playing' || status === 'connecting') pause()
    else void connect()
  }, [connect, pause, status])

  const setVolume = useCallback((value) => {
    const next = Math.min(1, Math.max(0, Number(value) || 0))
    setVolumeState(next)
    if (audioRef.current) audioRef.current.volume = next
  }, [])

  useEffect(() => {
    const el = audioRef.current
    if (!el) return undefined

    const onPlaying = () => {
      retryRef.current = 0
      setStatus('playing')
      setError('')
      applyMediaSession(true)
    }
    const onWaiting = () => {
      if (modeRef.current === 'playing') setStatus('connecting')
    }
    const recover = () => {
      if (!hadSession.current || modeRef.current !== 'playing') return
      if (retryRef.current >= 3) {
        setStatus('error')
        setError('No pudimos conectar con la radio')
        release()
        return
      }
      const delay = 2000 * 2 ** retryRef.current
      retryRef.current += 1
      window.clearTimeout(retryTimer.current)
      retryTimer.current = window.setTimeout(() => {
        void connect()
      }, delay)
    }

    el.addEventListener('playing', onPlaying)
    el.addEventListener('waiting', onWaiting)
    el.addEventListener('error', recover)
    el.addEventListener('stalled', recover)
    return () => {
      el.removeEventListener('playing', onPlaying)
      el.removeEventListener('waiting', onWaiting)
      el.removeEventListener('error', recover)
      el.removeEventListener('stalled', recover)
    }
  }, [applyMediaSession, connect, release])

  useEffect(() => {
    if (typeof navigator === 'undefined' || !('mediaSession' in navigator)) return undefined
    navigator.mediaSession.setActionHandler('play', () => void connect())
    navigator.mediaSession.setActionHandler('pause', pause)
    navigator.mediaSession.setActionHandler('stop', stop)
    return () => {
      navigator.mediaSession.setActionHandler('play', null)
      navigator.mediaSession.setActionHandler('pause', null)
      navigator.mediaSession.setActionHandler('stop', null)
    }
  }, [connect, pause, stop])

  useEffect(() => () => window.clearTimeout(retryTimer.current), [])

  const liveMessage =
    status === 'connecting'
      ? 'Conectando con la radio…'
      : status === 'playing'
        ? 'Radio en vivo'
        : status === 'error'
          ? error
          : ''

  const value = useMemo(
    () => ({
      ...meta,
      status,
      error,
      volume,
      visible,
      playing: status === 'playing',
      connecting: status === 'connecting',
      toggle,
      pause,
      stop,
      retry,
      setVolume,
    }),
    [error, meta, pause, retry, setVolume, status, stop, toggle, visible, volume],
  )

  return (
    <RadioContext.Provider value={value}>
      <audio ref={audioRef} preload="none" />
      <p className="sr-only" aria-live="polite">
        {liveMessage}
      </p>
      {children}
    </RadioContext.Provider>
  )
}
