import { useMemo } from 'react'
import { MiniMap } from '../map/MiniMap.jsx'
import { DEFAULT_NEIGHBORHOODS_CONTENT, haversineKm } from '../../data/neighborhoodsContent.js'

const CENTER = { lat: -26.2312, lng: -65.2818 }

function nearestHood(lat, lng, neighborhoods) {
  let best = { id: '', km: Infinity }
  for (const n of neighborhoods) {
    const km = haversineKm(lat, lng, n.lat, n.lng)
    if (km < best.km) best = { id: n.id || n.slug, km }
  }
  return best.km <= 4 ? best.id : ''
}

export function LocationPicker({
  lat,
  lng,
  address,
  neighborhoodId,
  onChange,
  neighborhoods,
  errors = {},
}) {
  const list = neighborhoods?.length ? neighborhoods : DEFAULT_NEIGHBORHOODS_CONTENT.neighborhoods

  const resolved = useMemo(() => nearestHood(lat, lng, list), [lat, lng, list])
  const hood = neighborhoodId || resolved

  function setPos(nextLat, nextLng) {
    onChange({
      lat: nextLat,
      lng: nextLng,
      neighborhoodId: nearestHood(nextLat, nextLng, list),
    })
  }

  function useMyLocation() {
    if (!navigator.geolocation) return
    navigator.geolocation.getCurrentPosition(
      (pos) => setPos(pos.coords.latitude, pos.coords.longitude),
      () => {},
      { enableHighAccuracy: true, timeout: 8000 },
    )
  }

  return (
    <div className="space-y-3">
      <MiniMap
        lat={lat || CENTER.lat}
        lng={lng || CENTER.lng}
        draggable
        onDrag={setPos}
        onPick={setPos}
        className="h-56 w-full"
        color="#F5C451"
        icon="cone"
      />
      <button
        type="button"
        onClick={useMyLocation}
        className="inline-flex min-h-11 items-center rounded-full border border-city-border bg-white px-4 text-sm font-semibold text-city-ink"
      >
        Usar mi ubicación
      </button>
      <label className="block">
        <span className="text-sm font-semibold text-city-ink">Dirección o referencia</span>
        <input
          value={address}
          onChange={(e) => onChange({ address: e.target.value })}
          className="mt-1 min-h-11 w-full rounded-2xl border border-city-border bg-white px-3 text-base"
          placeholder="Ej. 9 de Julio y Belgrano"
          autoComplete="street-address"
        />
      </label>
      <label className="block">
        <span className="text-sm font-semibold text-city-ink">Barrio</span>
        <select
          value={hood}
          onChange={(e) => onChange({ neighborhoodId: e.target.value })}
          className="mt-1 min-h-11 w-full rounded-2xl border border-city-border bg-white px-3 text-base"
          aria-invalid={Boolean(errors.neighborhoodId) || undefined}
          aria-describedby={errors.neighborhoodId ? 'err-hood' : undefined}
        >
          <option value="">Elegí el barrio</option>
          {list.map((n) => (
            <option key={n.id || n.slug} value={n.id || n.slug}>
              {n.name}
            </option>
          ))}
        </select>
        {errors.neighborhoodId ? (
          <p id="err-hood" className="mt-1 text-sm text-red-700">
            {errors.neighborhoodId}
          </p>
        ) : (
          <p className="mt-1 text-[12px] text-city-muted">Se detecta solo por el pin. Si no coincide, elegilo de la lista.</p>
        )}
      </label>
    </div>
  )
}
