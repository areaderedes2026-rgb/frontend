import { useState } from 'react'
import { readCoordinates } from '../../../utils/placeEditorState.js'

/** Pegar las coordenadas de Google Maps en vez de buscar el punto en el mapa. */
export function CoordinatesField({ onPlace }) {
  const [text, setText] = useState('')
  const found = readCoordinates(text)
  return (
    <label className="na-label">
      Pegar coordenadas de Google Maps (opcional)
      <input
        className="na-input"
        value={text}
        placeholder="-26.23041, -65.28257"
        onChange={(event) => {
          setText(event.target.value)
          const point = readCoordinates(event.target.value)
          if (point) onPlace(point.lat, point.lng)
        }}
      />
      <span className="na-hint" role="status">
        {found ? 'Listo: la marca ya está ahí.' : text.trim() ? 'Tienen que ser dos números separados por una coma.' : 'En Google Maps, clic derecho sobre el lugar y tocá los números.'}
      </span>
    </label>
  )
}
