import { useEffect, useRef, useState } from 'react'
import { useMediaQuery } from '../../hooks/useMediaQuery.js'
import { NewsIcon } from './NewsIcon.jsx'

const DEBOUNCE_MS = 250

export function NewsSearch({
  value,
  onSearch,
  label = 'Buscar noticias',
  placeholder = 'Buscar noticias por título, tema o barrio…',
}) {
  const [text, setText] = useState(value)
  const inputRef = useRef(null)
  const timerRef = useRef(null)
  const mobile = useMediaQuery('(max-width: 767px)')

  useEffect(() => () => window.clearTimeout(timerRef.current), [])

  /** Si la búsqueda cambia desde afuera (limpiar filtros, volver atrás), se refleja en el campo. */
  const [lastValue, setLastValue] = useState(value)
  if (value !== lastValue) {
    setLastValue(value)
    if (value !== text.trim()) setText(value)
  }

  useEffect(() => {
    function onKey(event) {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault()
        // En esta página el atajo es del buscador de noticias, no del buscador general.
        event.stopImmediatePropagation()
        inputRef.current?.focus()
        inputRef.current?.select()
      }
    }
    window.addEventListener('keydown', onKey, true)
    return () => window.removeEventListener('keydown', onKey, true)
  }, [])

  function submit(next, delay = 0) {
    window.clearTimeout(timerRef.current)
    timerRef.current = window.setTimeout(() => onSearch(next.trim()), delay)
  }

  return (
    <form
      role="search"
      className="nt-srch"
      onSubmit={(event) => {
        event.preventDefault()
        submit(text)
        inputRef.current?.blur()
      }}
    >
      <NewsIcon name="search" />
      <input
        ref={inputRef}
        type="search"
        enterKeyHint="search"
        autoComplete="off"
        maxLength={120}
        aria-label={label}
        placeholder={mobile ? `${label}…` : placeholder}
        value={text}
        onChange={(event) => {
          setText(event.target.value)
          submit(event.target.value, DEBOUNCE_MS)
        }}
      />
      {text ? (
        <button
          type="button"
          className="nt-srch__clear"
          aria-label="Borrar búsqueda"
          onClick={() => {
            setText('')
            submit('')
            inputRef.current?.focus()
          }}
        >
          <NewsIcon name="close" size={16} />
        </button>
      ) : (
        <kbd>Ctrl K</kbd>
      )}
      <button type="submit" className="nt-srch__go" aria-label="Buscar">
        <NewsIcon name="arrow" />
      </button>
    </form>
  )
}
