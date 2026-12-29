import { useEffect } from 'react'
import 'leaflet/dist/leaflet.css'
import { MapContainer, Marker, TileLayer, useMap, useMapEvents } from 'react-leaflet'
import { MAP_TILES } from '../../data/mapCatalog.js'
import { getMapPinIcon } from './mapPinIcons.js'

function Recenter({ lat, lng }) {
  const map = useMap()
  useEffect(() => {
    if (!Number.isFinite(Number(lat)) || !Number.isFinite(Number(lng))) return
    map.setView([Number(lat), Number(lng)])
  }, [lat, lng, map])
  return null
}

/** El recuadro puede cambiar de tamaño al abrirse una ventana: sin esto el mapa queda a medio dibujar. */
function FitBox() {
  const map = useMap()
  useEffect(() => {
    const observer = new ResizeObserver(() => map.invalidateSize({ animate: false }))
    observer.observe(map.getContainer())
    return () => observer.disconnect()
  }, [map])
  return null
}

function ClickCapture({ onPick }) {
  useMapEvents({
    click(e) {
      onPick?.(e.latlng.lat, e.latlng.lng)
    },
  })
  return null
}

export function MiniMap({
  lat,
  lng,
  color = '#0B1220',
  icon = 'home',
  zoom = 15,
  className = 'h-56 w-full',
  onPick,
  draggable = false,
  onDrag,
  marked = true,
}) {
  const position = [Number(lat) || -26.2312, Number(lng) || -65.2818]
  return (
    <div className={`overflow-hidden rounded-[24px] ${className}`}>
      <MapContainer
        center={position}
        zoom={zoom}
        className="h-full w-full"
        scrollWheelZoom={false}
        attributionControl
      >
        <TileLayer url={MAP_TILES.url} attribution={MAP_TILES.attribution} maxZoom={MAP_TILES.maxZoom} />
        <FitBox />
        <Recenter lat={lat} lng={lng} />
        {onPick ? <ClickCapture onPick={onPick} /> : null}
        {marked ? (
          <Marker
            position={position}
            icon={getMapPinIcon(color, icon)}
            draggable={draggable}
            eventHandlers={
              onDrag
                ? {
                    dragend: (e) => {
                      const p = e.target.getLatLng()
                      onDrag(p.lat, p.lng)
                    },
                  }
                : undefined
            }
          />
        ) : null}
      </MapContainer>
    </div>
  )
}
