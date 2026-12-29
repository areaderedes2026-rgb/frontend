import { useState } from 'react'
import { MapAdminPage } from '../../components/admin/map/MapAdminPage.jsx'
import { SortableList } from '../../components/admin/news/SortableList.jsx'
import { MapGlyph } from '../../components/map/MapGlyph.jsx'
import { Modal } from '../../components/ui/Modal.jsx'
import { MAP_COLORS, MAP_ICONS } from '../../data/mapIcons.js'
import { useLoaded } from '../../hooks/useLoaded.js'
import { deleteMapLayer, fetchAdminMap, saveMapLayer, sortMapLayers } from '../../services/mapPlacesService.js'
import '../../components/map/mapa.css'

const count = (n) => (n ? `${n} ${n === 1 ? 'lugar' : 'lugares'}` : 'Sin lugares')

export function AdminMapLayers() {
  const { data, loading, error, reload, setData } = useLoaded(fetchAdminMap)
  const [toast, setToast] = useState(null)
  const [editing, setEditing] = useState(null)
  const layers = data?.categories || []
  const total = (layer) => (data?.places || []).filter((place) => place.categorySlug === layer.slug).length

  async function saveOrder(next) {
    try {
      setData({ categories: await sortMapLayers(next.map((layer) => layer.id)) })
      setToast({ variant: 'success', message: 'Orden guardado.' })
    } catch (e) {
      setToast({ variant: 'error', message: e.message })
      reload()
    }
  }

  return (
    <MapAdminPage
      loading={loading}
      error={error}
      onRetry={reload}
      toast={toast}
      onToastEnd={setToast}
      action={
        <button type="button" className="na-btn na-btn--ink" onClick={() => setEditing({})}>
          Nueva capa
        </button>
      }
    >
      {editing ? (
        <LayerForm
          layer={editing}
          places={editing.id ? total(editing) : 0}
          onClose={() => setEditing(null)}
          onDone={(categories, message) => {
            setData({ categories })
            setEditing(null)
            setToast({ variant: 'success', message })
          }}
        />
      ) : null}
      <section className="na-card">
        <p className="na-hint">
          Son los filtros del mapa, en este orden. Una capa sin lugares no se muestra. Gastronomía, Hospedajes y Obras se suman solas desde sus propias
          secciones.
        </p>
        <SortableList
          items={layers}
          getKey={(layer) => layer.id}
          getName={(layer) => layer.name}
          onChange={(categories) => setData({ categories })}
          onCommit={saveOrder}
        >
          {(layer) => (
            <>
              <span className="mp-ico" style={{ '--c': layer.color }}>
                <MapGlyph icon={layer.icon} />
              </span>
              <button type="button" className="na-name" onClick={() => setEditing(layer)}>
                {layer.name} <small>{count(total(layer))}</small>
              </button>
              {layer.isActive ? null : <span className="na-state">Oculta</span>}
            </>
          )}
        </SortableList>
      </section>
    </MapAdminPage>
  )
}

function LayerForm({ layer, places, onClose, onDone }) {
  const [form, setForm] = useState({
    name: layer.name || '',
    icon: layer.icon || 'home',
    color: layer.color || MAP_COLORS[2][0],
    isActive: layer.isActive !== false,
  })
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const patch = (next) => setForm((prev) => ({ ...prev, ...next }))
  // Un color guardado de antes puede no estar en la paleta.
  const colors = MAP_COLORS.some(([value]) => value.toLowerCase() === form.color.toLowerCase()) ? MAP_COLORS : [...MAP_COLORS, [form.color, 'Actual']]

  async function run(task, message) {
    setBusy(true)
    setError('')
    try {
      onDone(await task(), message)
    } catch (e) {
      setError(e.message)
      setBusy(false)
    }
  }

  return (
    <Modal open onClose={onClose} loading={busy} title={layer.id ? `Editar «${layer.name}»` : 'Nueva capa'}>
      <form
        className="na na-stack"
        onSubmit={(event) => {
          event.preventDefault()
          run(() => saveMapLayer(layer.id, { ...form, name: form.name.trim() }), layer.id ? 'Cambios guardados.' : 'Capa agregada. Ya podés sumarle lugares.')
        }}
      >
        <label className="na-label">
          Nombre
          <input
            className="na-input"
            required
            autoFocus
            maxLength={40}
            value={form.name}
            placeholder="Farmacias"
            onChange={(event) => patch({ name: event.target.value })}
          />
        </label>
        <div className="na-label">
          Ícono
          <div className="na-icons" role="group" aria-label="Ícono">
            {MAP_ICONS.map((icon) => (
              <button
                key={icon.value}
                type="button"
                aria-pressed={form.icon === icon.value}
                aria-label={icon.label}
                title={icon.label}
                onClick={() => patch({ icon: icon.value })}
              >
                <MapGlyph icon={icon.value} />
              </button>
            ))}
          </div>
        </div>
        <div className="na-label">
          Color
          <div className="na-swatches" role="group" aria-label="Color">
            {colors.map(([value, label]) => (
              <button
                key={value}
                type="button"
                style={{ '--c': value }}
                aria-pressed={form.color.toLowerCase() === value.toLowerCase()}
                aria-label={label}
                title={label}
                onClick={() => patch({ color: value })}
              />
            ))}
          </div>
        </div>
        <p className="na-layer-view" aria-hidden>
          <span className="mp-ico" style={{ '--c': form.color }}>
            <MapGlyph icon={form.icon} />
          </span>
          {form.name.trim() || 'Así se ve en el mapa'}
        </p>
        <label className="na-check">
          <input type="checkbox" checked={form.isActive} onChange={(event) => patch({ isActive: event.target.checked })} />
          <span>
            <b>Mostrar en el mapa</b>
            <small>Si la ocultás, tampoco se ven sus lugares.</small>
          </span>
        </label>
        {error ? (
          <p className="na-error" role="alert">
            {error}
          </p>
        ) : null}
        <div className="na-toolbar">
          {!layer.id ? (
            <span />
          ) : places ? (
            <p className="na-hint">Tiene {count(places)}.</p>
          ) : (
            <button type="button" className="na-btn na-btn--danger" disabled={busy} onClick={() => run(() => deleteMapLayer(layer.id), 'Capa eliminada.')}>
              Eliminar
            </button>
          )}
          <button type="submit" className="na-btn na-btn--ink" disabled={busy}>
            {busy ? 'Guardando…' : 'Guardar'}
          </button>
        </div>
      </form>
    </Modal>
  )
}
