import { useCallback, useEffect, useId, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useSiteSearch } from '../../hooks/useSiteSearch.js'
import { IconMic, IconSend, IconSparkle } from './cityIcons.jsx'

function supportsSpeech() {
  if (typeof window === 'undefined') return false
  return Boolean(window.SpeechRecognition || window.webkitSpeechRecognition)
}

export function AssistantSearch({
  placeholder,
  placeholderMobile,
  compact = false,
  hideMic = false,
}) {
  const navigate = useNavigate()
  const listId = useId()
  const inputRef = useRef(null)
  const recRef = useRef(null)
  const [listening, setListening] = useState(false)
  const [speechOk] = useState(() => supportsSpeech())
  const { query, setQuery, items, loading, reset } = useSiteSearch()
  const showMic = speechOk && !hideMic && !compact
  const trimmed = query.trim()
  const showResults = trimmed.length >= 2

  useEffect(() => {
    function onFocusAssistant() {
      inputRef.current?.focus()
    }
    window.addEventListener('trancas:focus-assistant', onFocusAssistant)
    return () => window.removeEventListener('trancas:focus-assistant', onFocusAssistant)
  }, [])

  const goToItem = useCallback(
    (item) => {
      if (!item?.path) return
      navigate(item.path)
      reset()
    },
    [navigate, reset],
  )

  const submit = useCallback(
    (event) => {
      event?.preventDefault?.()
      if (items[0]?.path) {
        goToItem(items[0])
        return
      }
      if (trimmed) navigate(`/noticias?q=${encodeURIComponent(trimmed)}`)
    },
    [goToItem, items, navigate, trimmed],
  )

  const startSpeech = useCallback(() => {
    if (!speechOk) return
    const Ctor = window.SpeechRecognition || window.webkitSpeechRecognition
    try {
      recRef.current?.stop?.()
    } catch {
      /* ignore */
    }
    const rec = new Ctor()
    rec.lang = 'es-AR'
    rec.interimResults = false
    rec.maxAlternatives = 1
    rec.onresult = (e) => {
      const text = e.results?.[0]?.[0]?.transcript || ''
      if (text) setQuery(text)
      setListening(false)
    }
    rec.onerror = () => setListening(false)
    rec.onend = () => setListening(false)
    recRef.current = rec
    setListening(true)
    rec.start()
  }, [setQuery, speechOk])

  return (
    <form
      onSubmit={submit}
      className={`relative w-full rounded-[26px] bg-white shadow-city-card ${
        compact ? 'max-w-full' : 'max-w-[760px]'
      }`}
      role="search"
    >
      <div className="flex items-center gap-2 py-1.5 pl-2 pr-1.5 sm:gap-3 sm:pl-3">
        <span
          className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-linear-to-br from-city-blue to-[#7B6CF6] text-white"
          aria-hidden
        >
          <IconSparkle className="h-5 w-5" />
        </span>
        <input
          ref={inputRef}
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder={compact ? placeholderMobile : placeholder}
          aria-label="Preguntale a Trancas"
          aria-autocomplete="list"
          aria-controls={listId}
          aria-expanded={showResults}
          autoComplete="off"
          className="min-w-0 flex-1 bg-transparent text-base font-medium text-city-ink placeholder:text-city-muted focus:outline-none"
        />
        {showMic ? (
          <button
            type="button"
            onClick={startSpeech}
            aria-label={listening ? 'Detener dictado' : 'Dictar consulta'}
            aria-pressed={listening}
            className={`inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full transition focus:outline-none focus-visible:ring-2 focus-visible:ring-city-blue ${
              listening ? 'bg-city-blue-soft text-city-blue' : 'text-city-muted hover:bg-slate-100'
            }`}
          >
            <IconMic />
          </button>
        ) : null}
        <button
          type="submit"
          aria-label="Buscar"
          className="inline-flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-city-ink text-white transition hover:bg-black focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-city-blue"
        >
          <IconSend />
        </button>
      </div>
      {showResults ? (
        <ul
          id={listId}
          role="listbox"
          className="absolute left-0 right-0 top-[calc(100%+8px)] z-30 max-h-72 overflow-auto rounded-2xl border border-city-border bg-white p-2 shadow-city-card"
        >
          {loading && items.length === 0 ? (
            <li className="px-3 py-3 text-sm text-city-muted">Buscando…</li>
          ) : items.length === 0 ? (
            <li className="px-3 py-3 text-sm text-city-muted">Sin resultados para “{trimmed}”.</li>
          ) : (
            items.slice(0, 8).map((item) => (
              <li key={`${item.kind}-${item.id || item.path}`}>
                <button
                  type="button"
                  role="option"
                  onClick={() => goToItem(item)}
                  className="flex min-h-11 w-full flex-col rounded-xl px-3 py-2 text-left hover:bg-city-blue-soft focus:outline-none focus-visible:ring-2 focus-visible:ring-city-blue"
                >
                  <span className="text-sm font-semibold text-city-ink">{item.title}</span>
                  <span className="text-xs text-city-muted">{item.subtitle || item.kind}</span>
                </button>
              </li>
            ))
          )}
        </ul>
      ) : null}
    </form>
  )
}
