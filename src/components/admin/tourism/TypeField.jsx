import { useState } from 'react'
import { foldText } from '../../../data/neighborhoodsContent.js'

/** Los tipos que ya se usan y los sugeridos; con «Otro» se escribe uno nuevo. */
export function TypeField({ id, value, used, suggested, onChange }) {
  const options = []
  for (const name of [...used, ...suggested]) {
    if (name && !options.some((other) => foldText(other) === foldText(name))) options.push(name)
  }
  const [writing, setWriting] = useState(() => Boolean(value) && !options.includes(value))
  return (
    <div id={id} tabIndex={-1} className="na-label">
      Tipo
      <div className="na-chips" role="group" aria-label="Tipo">
        {options.map((name) => (
          <button
            key={name}
            type="button"
            aria-pressed={!writing && value === name}
            onClick={() => {
              setWriting(false)
              onChange(name)
            }}
          >
            {name}
          </button>
        ))}
        <button
          type="button"
          aria-pressed={writing}
          onClick={() => {
            setWriting(true)
            onChange('')
          }}
        >
          Otro tipo…
        </button>
      </div>
      {writing ? (
        <input className="na-input" maxLength={60} value={value} autoFocus aria-label="Nombre del tipo" placeholder="Escribí el tipo" onChange={(event) => onChange(event.target.value)} />
      ) : null}
    </div>
  )
}
