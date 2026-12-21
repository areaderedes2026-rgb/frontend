import { useEffect, useState } from 'react'
import { AdminPageShell } from '../../components/admin/AdminPageShell.jsx'
import { createAdminCivicPoll, fetchAdminCivicPolls, updateAdminCivicPoll } from '../../services/civicService.js'

function emptyForm() {
  const now = new Date()
  const later = new Date(now.getTime() + 14 * 86400000)
  return {
    question: '',
    opensAt: now.toISOString().slice(0, 16),
    closesAt: later.toISOString().slice(0, 16),
    isActive: true,
    isFeatured: true,
    resultsMode: 'after_vote',
    options: [{ label: '' }, { label: '' }],
  }
}

export function AdminCivicPolls() {
  const [polls, setPolls] = useState([])
  const [form, setForm] = useState(emptyForm)
  const [editing, setEditing] = useState('')
  const [error, setError] = useState('')

  async function load() {
    try {
      setPolls(await fetchAdminCivicPolls())
    } catch (e) {
      setError(e.message)
    }
  }

  useEffect(() => {
    void load()
  }, [])

  function setOption(i, label) {
    const options = [...form.options]
    options[i] = { ...options[i], label }
    setForm({ ...form, options })
  }

  async function onSubmit(e) {
    e.preventDefault()
    const payload = {
      ...form,
      opensAt: new Date(form.opensAt).toISOString(),
      closesAt: new Date(form.closesAt).toISOString(),
      options: form.options.filter((o) => o.label.trim()),
    }
    try {
      if (editing) await updateAdminCivicPoll(editing, payload)
      else await createAdminCivicPoll(payload)
      setForm(emptyForm())
      setEditing('')
      await load()
    } catch (err) {
      setError(err.message)
    }
  }

  return (
    <AdminPageShell title="Encuestas" subtitle="Crear, programar y ver resultados.">
      {error ? <p className="mb-3 text-sm text-red-700">{error}</p> : null}
      <form onSubmit={onSubmit} className="mb-6 space-y-3 rounded-2xl border bg-white p-4">
        <input className="min-h-11 w-full rounded-xl border px-3" placeholder="Pregunta" value={form.question} onChange={(e) => setForm({ ...form, question: e.target.value })} required />
        <div className="grid gap-3 min-[768px]:grid-cols-2">
          <label className="text-sm">Apertura<input type="datetime-local" className="mt-1 min-h-11 w-full rounded-xl border px-3" value={form.opensAt} onChange={(e) => setForm({ ...form, opensAt: e.target.value })} /></label>
          <label className="text-sm">Cierre<input type="datetime-local" className="mt-1 min-h-11 w-full rounded-xl border px-3" value={form.closesAt} onChange={(e) => setForm({ ...form, closesAt: e.target.value })} /></label>
        </div>
        {form.options.map((o, i) => (
          <input key={i} className="min-h-11 w-full rounded-xl border px-3" placeholder={`Opción ${i + 1}`} value={o.label} onChange={(e) => setOption(i, e.target.value)} />
        ))}
        {form.options.length < 6 ? (
          <button type="button" className="text-sm font-semibold text-sky-800" onClick={() => setForm({ ...form, options: [...form.options, { label: '' }] })}>
            Agregar opción
          </button>
        ) : null}
        <div className="flex flex-wrap gap-4 text-sm">
          <label><input type="checkbox" checked={form.isActive} onChange={(e) => setForm({ ...form, isActive: e.target.checked })} /> Activa</label>
          <label><input type="checkbox" checked={form.isFeatured} onChange={(e) => setForm({ ...form, isFeatured: e.target.checked })} /> Destacada en el inicio</label>
          <select value={form.resultsMode} onChange={(e) => setForm({ ...form, resultsMode: e.target.value })} className="rounded-xl border px-2">
            <option value="after_vote">Resultados después de votar</option>
            <option value="on_close">Resultados al cerrar</option>
            <option value="always">Siempre visibles</option>
          </select>
        </div>
        <button type="submit" className="min-h-11 rounded-xl bg-sky-700 px-4 text-sm font-semibold text-white">
          {editing ? 'Guardar encuesta' : 'Crear encuesta'}
        </button>
      </form>
      <ul className="space-y-3">
        {polls.map((p) => {
          const total = p.options.reduce((s, o) => s + (Number(o.votes) || 0), 0)
          return (
            <li key={p.id} className="rounded-2xl border bg-white p-4">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="font-bold">{p.question}</p>
                  <p className="text-sm text-slate-500">{total} votos</p>
                </div>
                <button
                  type="button"
                  className="text-sm font-semibold text-sky-800"
                  onClick={() => {
                    setEditing(p.id)
                    setForm({
                      question: p.question,
                      opensAt: new Date(p.opensAt).toISOString().slice(0, 16),
                      closesAt: new Date(p.closesAt).toISOString().slice(0, 16),
                      isActive: p.isActive,
                      isFeatured: p.isFeatured,
                      resultsMode: p.resultsMode,
                      options: p.options.map((o) => ({ label: o.label, votes: o.votes })),
                    })
                  }}
                >
                  Editar
                </button>
              </div>
              <ul className="mt-3 space-y-1 text-sm">
                {p.options.map((o) => (
                  <li key={o.id} className="flex justify-between">
                    <span>{o.label}</span>
                    <span>{o.votes}</span>
                  </li>
                ))}
              </ul>
            </li>
          )
        })}
      </ul>
    </AdminPageShell>
  )
}
