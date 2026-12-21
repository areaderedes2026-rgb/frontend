import { useEffect, useState } from 'react'
import { AdminPageShell } from '../../components/admin/AdminPageShell.jsx'
import { CategoryIcon } from '../../components/civic/CategoryIcon.jsx'
import { REPORT_ICON_KEYS } from '../../data/reportCategories.js'
import { fetchAdminCivicCategories, saveAdminCivicCategory } from '../../services/civicService.js'

export function AdminCivicCategories() {
  const [categories, setCategories] = useState([])
  const [form, setForm] = useState({ slug: '', name: '', icon: 'dot', areaName: '', isActive: true, sortOrder: 0 })
  const [error, setError] = useState('')

  async function load() {
    try {
      setCategories(await fetchAdminCivicCategories())
    } catch (e) {
      setError(e.message)
    }
  }

  useEffect(() => {
    void load()
  }, [])

  async function onSubmit(e) {
    e.preventDefault()
    try {
      await saveAdminCivicCategory(form)
      setForm({ slug: '', name: '', icon: 'dot', areaName: '', isActive: true, sortOrder: 0 })
      await load()
    } catch (err) {
      setError(err.message)
    }
  }

  return (
    <AdminPageShell title="Categorías de reporte" subtitle="Nombre, ícono y área responsable.">
      {error ? <p className="mb-3 text-sm text-red-700">{error}</p> : null}
      <form onSubmit={onSubmit} className="mb-6 grid gap-3 rounded-2xl border bg-white p-4 min-[768px]:grid-cols-2">
        <input className="min-h-11 rounded-xl border px-3" placeholder="Nombre" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required />
        <input className="min-h-11 rounded-xl border px-3" placeholder="slug (vacío = automático)" value={form.slug} onChange={(e) => setForm({ ...form, slug: e.target.value })} />
        <input className="min-h-11 rounded-xl border px-3" placeholder="Área responsable" value={form.areaName} onChange={(e) => setForm({ ...form, areaName: e.target.value })} />
        <select className="min-h-11 rounded-xl border px-3" value={form.icon} onChange={(e) => setForm({ ...form, icon: e.target.value })}>
          {REPORT_ICON_KEYS.map((k) => (
            <option key={k} value={k}>{k}</option>
          ))}
        </select>
        <label className="flex items-center gap-2 text-sm">
          <input type="checkbox" checked={form.isActive} onChange={(e) => setForm({ ...form, isActive: e.target.checked })} />
          Activa
        </label>
        <button type="submit" className="min-h-11 rounded-xl bg-sky-700 text-sm font-semibold text-white">Guardar categoría</button>
      </form>
      <ul className="divide-y rounded-2xl border bg-white">
        {categories.map((c) => (
          <li key={c.slug} className="flex min-h-11 items-center justify-between gap-3 px-4 py-2">
            <span className="flex items-center gap-2 font-semibold">
              <CategoryIcon name={c.icon} />
              {c.name}
            </span>
            <span className="text-sm text-slate-500">{c.areaName} · {c.isActive ? 'activa' : 'inactiva'}</span>
            <button
              type="button"
              className="text-sm font-semibold text-sky-800"
              onClick={() => setForm(c)}
            >
              Editar
            </button>
          </li>
        ))}
      </ul>
    </AdminPageShell>
  )
}
