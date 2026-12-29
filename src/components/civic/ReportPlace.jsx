import { useState } from 'react'
import { haversineKm, nearestNeighborhood } from '../../data/neighborhoodsContent.js'
import { useNeighborhood } from '../../context/NeighborhoodContext.jsx'
import { TOWN } from '../../utils/neighborhoodEditorState.js'
import { MiniMap } from '../map/MiniMap.jsx'
import { NewsIcon } from '../news/NewsIcon.jsx'

/** Más lejos, el punto puede ser de un barrio que no está cargado: mejor no adivinar. */
const HOOD_KM = 0.7
const MAX_KM = 60
const FAR = 'Ese punto queda fuera de Trancas. Marcá el lugar en el mapa.'

export function ReportPlace({ form, patch, error }) {
  const { neighborhoods, selected } = useNeighborhood()
  const [locating, setLocating] = useState(false)
  const [note, setNote] = useState('')
  const placed = form.lat != null
  // Hasta que se marque un punto, el mapa arranca en el barrio elegido en «Tu barrio».
  const view = placed ? form : selected || TOWN

  function mark(lat, lng) {
    if (haversineKm(lat, lng, TOWN.lat, TOWN.lng) > MAX_KM) {
      setNote(FAR)
      return
    }
    const near = nearestNeighborhood(neighborhoods, lat, lng)
    setNote('')
    patch({ lat, lng, neighborhoodId: near?.km <= HOOD_KM ? near.hood.id : '' })
  }

  function locate() {
    if (!navigator.geolocation) {
      setNote('Este dispositivo no puede decirnos dónde estás. Marcá el lugar en el mapa.')
      return
    }
    setLocating(true)
    setNote('')
    navigator.geolocation.getCurrentPosition(
      ({ coords }) => {
        setLocating(false)
        mark(coords.latitude, coords.longitude)
      },
      ({ code }) => {
        setLocating(false)
        setNote(code === 1 ? 'No tenemos permiso para ver tu ubicación. Marcá el lugar en el mapa.' : 'No pudimos ubicarte. Marcá el lugar en el mapa.')
      },
      { enableHighAccuracy: true, timeout: 12000 },
    )
  }

  return (
    <div className="cv-fields">
      <div>
        <p className="cv-map__tip" id="cv-map-tip">
          {placed ? 'Si no quedó justo, tocá otro punto o arrastrá la marca.' : 'Tocá el mapa donde está el problema.'}
        </p>
        <div className="cv-map" data-error={Boolean(error && !placed) || undefined}>
          <MiniMap lat={view.lat} lng={view.lng} marked={placed} zoom={16} draggable onDrag={mark} onPick={mark} className="h-full w-full" color="#0B1220" icon="cone" />
        </div>
        <button type="button" className="nt-chip cv-locate" disabled={locating} onClick={locate}>
          <NewsIcon name="locate" size={18} /> {locating ? 'Buscando…' : 'Usar mi ubicación'}
        </button>
        {error || note ? (
          <p className="cv-error" role="alert">
            {note || error}
          </p>
        ) : null}
      </div>
      <label className="cv-label">
        Dirección o referencia <small>Opcional</small>
        <input value={form.address} maxLength={220} placeholder="Calle y altura, esquina, frente a…" onChange={(event) => patch({ address: event.target.value })} />
      </label>
      {neighborhoods.length ? (
        <label className="cv-label">
          Barrio
          <select value={form.neighborhoodId} onChange={(event) => patch({ neighborhoodId: event.target.value })}>
            <option value="">No está en la lista</option>
            {neighborhoods.map((hood) => (
              <option key={hood.id} value={hood.id}>
                {hood.name}
              </option>
            ))}
          </select>
        </label>
      ) : null}
    </div>
  )
}
