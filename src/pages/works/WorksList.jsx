import { useEffect, useMemo, useState } from 'react'
import L from 'leaflet'
import 'leaflet/dist/leaflet.css'
import { MapContainer, Marker, Popup, TileLayer } from 'react-leaflet'
import { Link } from 'react-router-dom'
import { WorkCard, WorkCardSkeleton } from '../../components/city/WorkCard.jsx'
import { Container } from '../../components/ui/Container.jsx'
import { WORK_STATUSES, WORK_TYPES, workStatusMeta } from '../../data/worksCatalog.js'
import { useNeighborhood } from '../../context/NeighborhoodContext.jsx'
import { fetchPublicWorks } from '../../services/worksService.js'
import { ROUTES } from '../../utils/constants.js'

function pinIcon(status) {
  const color = workStatusMeta(status).pin
  return L.divIcon({
    className: '',
    html: `<div style="width:18px;height:18px;border-radius:999px;background:${color};border:2px solid #fff;box-shadow:0 4px 10px rgba(0,0,0,.25)"></div>`,
    iconSize: [18, 18],
    iconAnchor: [9, 9],
  })
}

export function WorksList() {
  const { neighborhoods } = useNeighborhood()
  const [works, setWorks] = useState([])
  const [loading, setLoading] = useState(true)
  const [q, setQ] = useState('')
  const [status, setStatus] = useState('all')
  const [barrio, setBarrio] = useState('all')
  const [type, setType] = useState('all')
  const [view, setView] = useState('list')
  const [filtersOpen, setFiltersOpen] = useState(false)

  useEffect(() => {
    let cancelled = false
    fetchPublicWorks()
      .then((items) => {
        if (!cancelled) setWorks(items)
      })
      .finally(() => {
        if (!cancelled) setLoading(false)
      })
    return () => {
      cancelled = true
    }
  }, [])

  const filtered = useMemo(() => {
    const query = q.trim().toLowerCase()
    return works.filter((w) => {
      if (status !== 'all' && w.status !== status) return false
      if (type !== 'all' && w.workType !== type) return false
      if (barrio !== 'all' && !(w.neighborhoodIds || []).includes(barrio)) return false
      if (query) {
        const hay = `${w.title} ${w.description} ${w.locationLabel}`.toLowerCase()
        if (!hay.includes(query)) return false
      }
      return true
    })
  }, [works, q, status, barrio, type])

  const mapped = filtered.filter((w) => w.lat != null && w.lng != null)

  const filters = (
    <div className="grid gap-3 min-[768px]:grid-cols-4">
      <input
        value={q}
        onChange={(e) => setQ(e.target.value)}
        placeholder="Buscar obras"
        className="h-11 rounded-full border border-city-border bg-white px-4 text-sm"
      />
      <select value={status} onChange={(e) => setStatus(e.target.value)} className="h-11 rounded-full border border-city-border bg-white px-4 text-sm">
        <option value="all">Todos los estados</option>
        {WORK_STATUSES.map((s) => (
          <option key={s.id} value={s.id}>
            {s.label}
          </option>
        ))}
      </select>
      <select value={barrio} onChange={(e) => setBarrio(e.target.value)} className="h-11 rounded-full border border-city-border bg-white px-4 text-sm">
        <option value="all">Todos los barrios</option>
        {(neighborhoods || []).map((n) => (
          <option key={n.id} value={n.id}>
            {n.name}
          </option>
        ))}
      </select>
      <select value={type} onChange={(e) => setType(e.target.value)} className="h-11 rounded-full border border-city-border bg-white px-4 text-sm">
        <option value="all">Todos los tipos</option>
        {WORK_TYPES.map((t) => (
          <option key={t.id} value={t.id}>
            {t.label}
          </option>
        ))}
      </select>
    </div>
  )

  return (
    <div className="bg-city-bg pb-16 pt-8">
      <Container>
        <p className="text-sm font-semibold text-city-blue">Transparencia</p>
        <h1 className="mt-2 font-display text-[38px] font-bold leading-tight tracking-[-0.03em] text-city-ink min-[1200px]:text-[52px]">
          Obras en marcha
        </h1>
        <p className="mt-3 max-w-xl text-[15px] text-city-muted">
          Estado, avance y ubicación de las obras municipales. Datos públicos cuando están cargados.
        </p>

        <div className="mt-6 hidden min-[768px]:block">{filters}</div>
        <div className="mt-6 min-[768px]:hidden">
          <button
            type="button"
            className="inline-flex h-11 items-center rounded-full border border-city-border bg-white px-4 text-sm font-semibold"
            onClick={() => setFiltersOpen(true)}
          >
            Filtros
          </button>
        </div>

        <div className="mt-4 inline-flex rounded-full bg-[#EEF0EA] p-1">
          {['list', 'map'].map((mode) => (
            <button
              key={mode}
              type="button"
              className={`h-11 min-w-[88px] rounded-full px-4 text-sm font-semibold ${
                view === mode ? 'bg-city-ink text-white' : 'text-city-ink'
              }`}
              onClick={() => setView(mode)}
            >
              {mode === 'list' ? 'Lista' : 'Mapa'}
            </button>
          ))}
        </div>

        {loading ? (
          <div className="mt-8 grid gap-4 min-[768px]:grid-cols-2 min-[1200px]:grid-cols-3">
            {[0, 1, 2].map((i) => (
              <WorkCardSkeleton key={i} />
            ))}
          </div>
        ) : view === 'map' ? (
          <div className="mt-8 h-[520px] overflow-hidden rounded-[28px]">
            <MapContainer
              center={[-26.2312, -65.2818]}
              zoom={13}
              className="h-full w-full"
              scrollWheelZoom
            >
              <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" attribution="&copy; OpenStreetMap" />
              {mapped.map((w) => (
                <Marker key={w.id} position={[w.lat, w.lng]} icon={pinIcon(w.status)}>
                  <Popup>
                    <Link to={ROUTES.workDetail(w.slug)} className="font-semibold text-city-ink">
                      {w.title}
                    </Link>
                  </Popup>
                </Marker>
              ))}
            </MapContainer>
          </div>
        ) : filtered.length ? (
          <div className="mt-8 grid gap-[18px] min-[768px]:grid-cols-2 min-[1200px]:grid-cols-3">
            {filtered.map((work) => (
              <WorkCard key={work.id} work={work} />
            ))}
          </div>
        ) : (
          <p className="mt-8 rounded-[28px] border border-dashed border-city-border bg-white p-6 text-sm text-city-muted">
            No hay obras publicadas con esos filtros.
          </p>
        )}
      </Container>

      {filtersOpen ? (
        <div className="fixed inset-0 z-[80] min-[768px]:hidden">
          <button type="button" className="absolute inset-0 bg-black/40" aria-label="Cerrar" onClick={() => setFiltersOpen(false)} />
          <div className="absolute inset-x-0 bottom-0 rounded-t-3xl bg-white p-4 pb-[max(1rem,env(safe-area-inset-bottom))]">
            <p className="mb-3 font-bold">Filtros</p>
            {filters}
            <button
              type="button"
              className="mt-4 flex h-11 w-full items-center justify-center rounded-full bg-city-ink text-sm font-semibold text-white"
              onClick={() => setFiltersOpen(false)}
            >
              Ver resultados
            </button>
          </div>
        </div>
      ) : null}
    </div>
  )
}
