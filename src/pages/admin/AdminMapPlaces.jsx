import { useMemo, useState } from 'react'
import { Link, useLocation, useNavigate, useSearchParams } from 'react-router-dom'
import { Eye, EyeOff, Trash2 } from 'lucide-react'
import { SearchField } from '../../components/admin/SearchField.jsx'
import { MapAdminPage } from '../../components/admin/map/MapAdminPage.jsx'
import { MapCanvas } from '../../components/map/MapCanvas.jsx'
import { MapGlyph } from '../../components/map/MapGlyph.jsx'
import { ConfirmDialog } from '../../components/ui/ConfirmDialog.jsx'
import { foldText } from '../../data/neighborhoodsContent.js'
import { useLoaded } from '../../hooks/useLoaded.js'
import { deleteMapPlace, fetchAdminMap, setMapPlaceVisible } from '../../services/mapPlacesService.js'
import { ROUTES } from '../../utils/constants.js'
import '../../components/map/mapa.css'

const STATES = {
  revisar: ['Por revisar', (place) => place.needsReview],
  repetidos: ['Repetidos', (place) => place.twin],
  ocultos: ['Ocultos', (place) => !place.isVisible],
}
const count = (n) => `${n} ${n === 1 ? 'lugar' : 'lugares'}`

function PlaceRow({ place, layer, search, onToggle, onDelete }) {
  return (
    <li>
      <div className="na-row na-row--place" data-hidden={place.isVisible ? undefined : ''}>
        <span className="mp-ico" style={{ '--c': layer?.color || '#0B1220' }}>
          <MapGlyph icon={layer?.icon} />
        </span>
        <div>
          <p className="na-row__title">
            <Link to={ROUTES.adminMapEdit(place.id)} state={{ search }} className="na-clamp">
              {place.name}
            </Link>
          </p>
          <p className="na-row__meta">
            {place.isVisible ? null : <span className="na-state">Oculto</span>}
            {place.needsReview ? <span className="na-state na-state--draft">Por revisar</span> : null}
            {place.twin ? <span className="na-state na-state--draft">Repetido</span> : null}
            <span>{layer?.name || 'Sin capa'}</span>
            {place.address ? <span className="na-clamp">{place.address}</span> : null}
          </p>
        </div>
        <div className="na-row-actions">
          <button
            type="button"
            className="na-icon"
            aria-label={`${place.isVisible ? 'Ocultar' : 'Mostrar'}: ${place.name}`}
            title={place.isVisible ? 'Ocultar del mapa' : 'Mostrar en el mapa'}
            onClick={onToggle}
          >
            {place.isVisible ? <Eye size={18} aria-hidden /> : <EyeOff size={18} aria-hidden />}
          </button>
          <button type="button" className="na-icon" aria-label={`Eliminar: ${place.name}`} title="Eliminar" onClick={onDelete}>
            <Trash2 size={18} aria-hidden />
          </button>
        </div>
      </div>
    </li>
  )
}

export function AdminMapPlaces() {
  const navigate = useNavigate()
  const { state, search } = useLocation()
  const [params, setParams] = useSearchParams()
  const { data, loading, error, reload, setData } = useLoaded(fetchAdminMap)
  const [toast, setToast] = useState(() => (state?.flash ? { variant: 'success', message: state.flash } : null))
  const [target, setTarget] = useState(null)
  const [deleting, setDeleting] = useState(false)

  const query = params.get('q') || ''
  const layerSlug = params.get('capa') || ''
  const only = STATES[params.get('estado')] ? params.get('estado') : ''
  const onMap = params.get('vista') === 'mapa'
  const setParam = (key, value) =>
    setParams(
      (prev) => {
        const next = new URLSearchParams(prev)
        if (value) next.set(key, value)
        else next.delete(key)
        return next
      },
      { replace: true },
    )

  const layers = useMemo(() => new Map((data?.categories || []).map((layer) => [layer.slug, layer])), [data])
  const places = useMemo(() => {
    const totals = new Map()
    const list = data?.places || []
    for (const place of list) totals.set(foldText(place.name).trim(), (totals.get(foldText(place.name).trim()) || 0) + 1)
    return list
      .map((place) => ({ ...place, twin: totals.get(foldText(place.name).trim()) > 1 }))
      .sort((a, b) => a.name.localeCompare(b.name, 'es'))
  }, [data])
  const shown = useMemo(() => {
    const words = foldText(query).split(/\s+/).filter(Boolean)
    return places.filter((place) => {
      if (layerSlug && place.categorySlug !== layerSlug) return false
      if (only && !STATES[only][1](place)) return false
      const text = foldText(`${place.name} ${place.address} ${place.description}`)
      return words.every((word) => text.includes(word))
    })
  }, [places, query, layerSlug, only])
  const pending = places.filter((place) => place.needsReview).length

  async function toggle(place) {
    const swap = (next) => setData((prev) => ({ places: prev.places.map((item) => (item.id === place.id ? { ...item, ...next } : item)) }))
    swap({ isVisible: !place.isVisible })
    try {
      swap(await setMapPlaceVisible(place.id, !place.isVisible))
      setToast({ variant: 'success', message: `«${place.name}» ${place.isVisible ? 'ya no se ve en el mapa' : 'se ve en el mapa'}.` })
    } catch (e) {
      swap({ isVisible: place.isVisible })
      setToast({ variant: 'error', message: e.message })
    }
  }

  async function confirmDelete() {
    setDeleting(true)
    try {
      await deleteMapPlace(target.id)
      setData((prev) => ({ places: prev.places.filter((place) => place.id !== target.id) }))
      setToast({ variant: 'success', message: 'Lugar eliminado.' })
      setTarget(null)
    } catch (e) {
      setToast({ variant: 'error', message: e.message })
    }
    setDeleting(false)
  }

  return (
    <MapAdminPage
      loading={loading}
      error={error}
      onRetry={reload}
      toast={toast}
      onToastEnd={setToast}
      action={
        <Link to={ROUTES.adminMapCreate} state={{ search }} className="na-btn na-btn--ink">
          Nuevo lugar
        </Link>
      }
    >
      <ConfirmDialog
        open={Boolean(target)}
        onClose={() => setTarget(null)}
        title="¿Eliminar este lugar?"
        description={`Se borra «${target?.name}» del mapa. No se puede deshacer.${
          target?.events ? ` ${target.events === 1 ? 'Un evento lo señala y se queda' : `${target.events} eventos lo señalan y se quedan`} sin mapa.` : ''
        } Si solo querés que no se vea, podés ocultarlo.`}
        confirmLabel="Eliminar"
        loading={deleting}
        onConfirm={confirmDelete}
      />
      <div className="na-stack">
        {pending ? (
          <p className="na-warn na-warn--flat">
            {pending === 1 ? 'Un lugar vino' : `${pending} lugares vinieron`} de fábrica con la ubicación aproximada. En el sitio se avisa y no se muestra
            su horario. Abrilos, corregilos y guardá, o eliminá los que no correspondan.{' '}
            {only === 'revisar' ? null : (
              <button type="button" className="na-inline-link" onClick={() => setParam('estado', 'revisar')}>
                Ver cuáles son
              </button>
            )}
          </p>
        ) : null}
        <div className="na-filters na-filters--map">
          <label className="na-label">
            Buscar
            <SearchField value={query} placeholder="Nombre o dirección" onChange={(value) => setParam('q', value)} />
          </label>
          <label className="na-label">
            Capa
            <select className="na-input" value={layerSlug} onChange={(event) => setParam('capa', event.target.value)}>
              <option value="">Todas</option>
              {[...layers.values()].map((layer) => (
                <option key={layer.slug} value={layer.slug}>
                  {layer.name}
                </option>
              ))}
            </select>
          </label>
          <label className="na-label">
            Estado
            <select className="na-input" value={only} onChange={(event) => setParam('estado', event.target.value)}>
              <option value="">Todos</option>
              {Object.entries(STATES).map(([key, [label, test]]) => (
                <option key={key} value={key}>
                  {label} ({places.filter(test).length})
                </option>
              ))}
            </select>
          </label>
          <div className="na-seg na-seg--full" role="group" aria-label="Cómo verlos">
            <button type="button" aria-pressed={!onMap} onClick={() => setParam('vista', '')}>
              Lista
            </button>
            <button type="button" aria-pressed={onMap} onClick={() => setParam('vista', 'mapa')}>
              Mapa
            </button>
          </div>
        </div>
        {shown.length ? (
          <>
            <p className="na-count" role="status">
              {count(shown.length)}
              {onMap ? ' · tocá una marca para editarla' : ''}
            </p>
            {onMap ? (
              <div className="na-stage nt">
                <MapCanvas
                  places={shown}
                  colorOf={(place) => layers.get(place.categorySlug)?.color || '#0B1220'}
                  iconOf={(place) => layers.get(place.categorySlug)?.icon}
                  onSelect={(place) => navigate(ROUTES.adminMapEdit(place.id), { state: { search } })}
                />
              </div>
            ) : (
              <ul className="na-card na-rows">
                {shown.map((place) => (
                  <PlaceRow
                    key={place.id}
                    place={place}
                    layer={layers.get(place.categorySlug)}
                    search={search}
                    onToggle={() => toggle(place)}
                    onDelete={() => setTarget(place)}
                  />
                ))}
              </ul>
            )}
          </>
        ) : places.length ? (
          <div className="na-card na-empty">
            <h2>Ningún lugar coincide</h2>
            <button type="button" className="na-btn" onClick={() => setParams(onMap ? { vista: 'mapa' } : {}, { replace: true })}>
              Quitar los filtros
            </button>
          </div>
        ) : (
          <div className="na-card na-empty">
            <h2>Todavía no hay lugares</h2>
            <p>El mapa del inicio los muestra apenas cargues el primero.</p>
            <Link to={ROUTES.adminMapCreate} className="na-btn na-btn--ink">
              Nuevo lugar
            </Link>
          </div>
        )}
      </div>
    </MapAdminPage>
  )
}
