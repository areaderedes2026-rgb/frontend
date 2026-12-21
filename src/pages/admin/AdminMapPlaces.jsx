import { useCallback, useEffect, useState } from 'react'
import { AdminPageShell } from '../../components/admin/AdminPageShell.jsx'
import { MiniMap } from '../../components/map/MiniMap.jsx'
import { Button } from '../../components/ui/Button.jsx'
import { inputClass, labelClass } from '../../components/ui/formStyles.js'
import { MAP_CATEGORIES } from '../../data/mapCatalog.js'
import {
  createMapPlace,
  deleteMapPlace,
  fetchAdminMap,
  updateMapPlace,
} from '../../services/mapPlacesService.js'
import { isApiConfigured } from '../../utils/apiConfig.js'

const empty = {
  name: '',
  categorySlug: 'municipio',
  description: '',
  address: '',
  lat: -26.2312,
  lng: -65.2818,
  phone: '',
  internalPath: '',
  isVisible: true,
}

export function AdminMapPlaces() {
  const [places, setPlaces] = useState([])
  const [categories, setCategories] = useState(MAP_CATEGORIES)
  const [filter, setFilter] = useState('all')
  const [editing, setEditing] = useState(null)
  const [form, setForm] = useState(empty)
  const [error, setError] = useState('')

  const load = useCallback(async () => {
    if (!isApiConfigured()) return
    const data = await fetchAdminMap()
    setPlaces(data.places || [])
    if (data.categories?.length) setCategories(data.categories)
  }, [])

  useEffect(() => {
    load().catch((e) => setError(e.message))
  }, [load])

  const visible = filter === 'all' ? places : places.filter((p) => p.categorySlug === filter)

  async function save(e) {
    e.preventDefault()
    try {
      if (editing === 'new') await createMapPlace(form)
      else await updateMapPlace(editing, form)
      setEditing(null)
      await load()
    } catch (err) {
      setError(err.message)
    }
  }

  return (
    <AdminPageShell
      showBackLink={false}
      title="Mapa / Lugares"
      subtitle="Capas, pines y fichas del mapa interactivo. Clic o arrastre el pin para fijar la ubicación."
      maxWidthClass="max-w-6xl"
      variant="plain"
      actions={
        <Button type="button" onClick={() => { setForm(empty); setEditing('new') }}>
          Nuevo lugar
        </Button>
      }
    >
      {error ? <p className="mb-3 rounded-xl bg-red-50 px-3 py-2 text-sm text-red-800">{error}</p> : null}
      <div className="mb-4">
        <select className={inputClass} value={filter} onChange={(e) => setFilter(e.target.value)}>
          <option value="all">Todas las capas</option>
          {categories.map((c) => (
            <option key={c.slug} value={c.slug}>
              {c.name}
            </option>
          ))}
        </select>
      </div>
      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white">
        <table className="w-full text-left text-sm">
          <thead className="bg-slate-50 text-xs uppercase text-slate-500">
            <tr>
              <th className="px-4 py-3">Lugar</th>
              <th className="px-4 py-3">Capa</th>
              <th className="px-4 py-3">Visible</th>
              <th className="px-4 py-3" />
            </tr>
          </thead>
          <tbody>
            {visible.map((row) => (
              <tr key={row.id} className="border-t border-slate-100">
                <td className="px-4 py-3 font-semibold">{row.name}</td>
                <td className="px-4 py-3">{row.categorySlug}</td>
                <td className="px-4 py-3">{row.isVisible ? 'Sí' : 'No'}</td>
                <td className="px-4 py-3 text-right">
                  <Button type="button" variant="secondary" className="mr-2 px-3! py-1.5! text-xs!" onClick={() => { setForm({ ...empty, ...row }); setEditing(row.id) }}>
                    Editar
                  </Button>
                  <Button type="button" variant="danger" className="px-3! py-1.5! text-xs!" onClick={async () => { await deleteMapPlace(row.id); load() }}>
                    Borrar
                  </Button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {editing ? (
        <form onSubmit={save} className="mt-6 grid gap-6 min-[1200px]:grid-cols-[1fr_360px]">
          <div className="space-y-3 rounded-2xl border border-slate-200 bg-white p-5">
            <label className={labelClass}>
              Nombre
              <input className={inputClass} value={form.name} onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))} required />
            </label>
            <label className={labelClass}>
              Capa
              <select className={inputClass} value={form.categorySlug} onChange={(e) => setForm((f) => ({ ...f, categorySlug: e.target.value }))}>
                {categories.map((c) => (
                  <option key={c.slug} value={c.slug}>{c.name}</option>
                ))}
              </select>
            </label>
            <label className={labelClass}>
              Dirección
              <input className={inputClass} value={form.address || ''} onChange={(e) => setForm((f) => ({ ...f, address: e.target.value }))} />
            </label>
            <label className={labelClass}>
              Teléfono
              <input className={inputClass} value={form.phone || ''} onChange={(e) => setForm((f) => ({ ...f, phone: e.target.value }))} />
            </label>
            <label className={labelClass}>
              Link interno
              <input className={inputClass} value={form.internalPath || ''} onChange={(e) => setForm((f) => ({ ...f, internalPath: e.target.value }))} />
            </label>
            <div className="grid grid-cols-2 gap-3">
              <label className={labelClass}>
                Lat
                <input className={inputClass} value={form.lat} onChange={(e) => setForm((f) => ({ ...f, lat: e.target.value }))} />
              </label>
              <label className={labelClass}>
                Lng
                <input className={inputClass} value={form.lng} onChange={(e) => setForm((f) => ({ ...f, lng: e.target.value }))} />
              </label>
            </div>
            <label className="flex min-h-11 items-center gap-2 text-sm font-semibold">
              <input type="checkbox" checked={form.isVisible !== false} onChange={(e) => setForm((f) => ({ ...f, isVisible: e.target.checked }))} />
              Visible
            </label>
            <div className="flex gap-2">
              <Button type="submit">Guardar</Button>
              <Button type="button" variant="secondary" onClick={() => setEditing(null)}>Cerrar</Button>
            </div>
          </div>
          <MiniMap
            lat={form.lat}
            lng={form.lng}
            draggable
            onPick={(lat, lng) => setForm((f) => ({ ...f, lat, lng }))}
            onDrag={(lat, lng) => setForm((f) => ({ ...f, lat, lng }))}
            className="h-[360px] w-full"
          />
        </form>
      ) : null}
    </AdminPageShell>
  )
}
