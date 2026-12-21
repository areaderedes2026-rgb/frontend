import 'leaflet/dist/leaflet.css'
import { MapContainer, Marker, TileLayer, useMapEvents } from 'react-leaflet'
import { MAP_TILES } from '../../data/mapCatalog.js'
import { getMapPinIcon } from './mapPinIcons.js'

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
        {onPick ? <ClickCapture onPick={onPick} /> : null}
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
      </MapContainer>
    </div>
  )
}
