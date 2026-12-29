import { useId, useState } from 'react'
import { NewsIcon } from '../news/NewsIcon.jsx'
import { readReportCode } from '../../utils/civicText.js'

/** Buscador por número de reporte. */
export function ReportSearch({ code = '', onSearch }) {
  const [text, setText] = useState(code)
  const [error, setError] = useState('')
  const errorId = useId()

  // Si se elige otro reporte desde afuera, se refleja en el campo.
  const [lastCode, setLastCode] = useState(code)
  if (code !== lastCode) {
    setLastCode(code)
    setText(code)
    setError('')
  }

  return (
    <form
      onSubmit={(event) => {
        event.preventDefault()
        const found = readReportCode(text)
        setError(found ? '' : 'Escribí el número completo, por ejemplo R-2026-00012.')
        if (found) onSearch(found)
      }}
    >
      <div className="nt-srch cv-srch">
        <input
          aria-label="Número de reporte"
          aria-invalid={Boolean(error) || undefined}
          aria-describedby={error ? errorId : undefined}
          placeholder="Número de reporte"
          autoComplete="off"
          autoCapitalize="characters"
          enterKeyHint="search"
          maxLength={24}
          value={text}
          onChange={(event) => {
            setText(event.target.value)
            setError('')
          }}
        />
        <button type="submit" className="nt-srch__go" aria-label="Buscar mi reporte">
          <NewsIcon name="arrow" />
        </button>
      </div>
      {error ? (
        <p id={errorId} className="cv-error" role="alert">
          {error}
        </p>
      ) : null}
    </form>
  )
}
