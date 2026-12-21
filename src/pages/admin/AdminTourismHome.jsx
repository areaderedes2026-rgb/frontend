import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { AdminPageShell } from '../../components/admin/AdminPageShell.jsx'
import { NewsImageFields } from '../../components/admin/NewsImageFields.jsx'
import { Toast } from '../../components/ui/Toast.jsx'
import { inputClass, labelClass, textareaClass } from '../../components/ui/formStyles.js'
import { fetchTourismGuide, saveTourismGuide } from '../../services/tourismGuideService.js'
import { DEFAULT_TOURISM_GUIDE, mergeTourismGuide } from '../../data/discoverTrancasContent.js'
import { ROUTES } from '../../utils/constants.js'

export function AdminTourismHome() {
  const [form, setForm] = useState(DEFAULT_TOURISM_GUIDE)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [toast, setToast] = useState(null)

  useEffect(() => {
    fetchTourismGuide()
      .then((g) => setForm(mergeTourismGuide(g)))
      .finally(() => setLoading(false))
  }, [])

  function updateTile(i, patch) {
    setForm((prev) => {
      const tiles = [...(prev.tiles || [])]
      tiles[i] = { ...tiles[i], ...patch }
      return { ...prev, tiles }
    })
  }

  function updatePractical(path, value) {
    setForm((prev) => {
      const practical = { ...prev.practical }
      if (path.startsWith('howToArrive.')) {
        practical.howToArrive = { ...practical.howToArrive, [path.split('.')[1]]: value }
      } else if (path.startsWith('contact.')) {
        practical.contact = { ...practical.contact, [path.split('.')[1]]: value }
      } else if (path === 'useful.items') {
        practical.useful = { ...practical.useful, items: value }
      } else if (path.startsWith('useful.')) {
        practical.useful = { ...practical.useful, [path.split('.')[1]]: value }
      }
      return { ...prev, practical }
    })
  }

  async function onSave(e) {
    e.preventDefault()
    setSaving(true)
    try {
      const saved = await saveTourismGuide(form)
      setForm(saved)
      setToast({ type: 'success', message: 'Guía de inicio guardada.' })
    } catch (err) {
      setToast({ type: 'error', message: err.message || 'No se pudo guardar.' })
    } finally {
      setSaving(false)
    }
  }

  return (
    <AdminPageShell
      title="Turismo → Inicio"
      subtitle="Tiles de «Descubrí Trancas», itinerarios e información práctica. No inventes distancias ni horarios: dejá pendiente lo que el municipio no haya confirmado."
      maxWidthClass="max-w-4xl"
    >
      {toast ? <Toast type={toast.type} message={toast.message} onClose={() => setToast(null)} /> : null}
      {loading ? (
        <p className="text-sm text-slate-500">Cargando…</p>
      ) : (
        <form onSubmit={onSave} className="space-y-8">
          <section className="rounded-2xl border border-slate-200 bg-white p-5">
            <h2 className="text-lg font-semibold">Tiles del inicio</h2>
            <p className="mt-1 text-sm text-slate-500">
              Fotos Cloudinary y punto focal (0–1). El orden define la vidriera.
            </p>
            <div className="mt-4 space-y-6">
              {(form.tiles || []).map((tile, i) => (
                <article key={tile.id || i} className="rounded-2xl border border-slate-100 bg-slate-50 p-4">
                  <p className="text-xs font-bold uppercase tracking-wide text-slate-500">{tile.id}</p>
                  <div className="mt-3 grid gap-3 sm:grid-cols-2">
                    <label className={labelClass}>
                      Título
                      <input className={inputClass} value={tile.title || ''} onChange={(e) => updateTile(i, { title: e.target.value })} />
                    </label>
                    <label className={labelClass}>
                      Link
                      <input className={inputClass} value={tile.href || ''} onChange={(e) => updateTile(i, { href: e.target.value })} />
                    </label>
                    <label className={`${labelClass} sm:col-span-2`}>
                      Bajada
                      <textarea className={textareaClass} value={tile.subtitle || ''} onChange={(e) => updateTile(i, { subtitle: e.target.value })} />
                    </label>
                    <label className={labelClass}>
                      Insignia (opcional)
                      <input className={inputClass} value={tile.badge || ''} onChange={(e) => updateTile(i, { badge: e.target.value })} />
                    </label>
                    <label className={labelClass}>
                      Orden
                      <input type="number" className={inputClass} value={tile.sortOrder ?? i * 10} onChange={(e) => updateTile(i, { sortOrder: Number(e.target.value) })} />
                    </label>
                    {tile.kind === 'photo' ? (
                      <>
                        <div className="sm:col-span-2">
                          <NewsImageFields
                            imageUrl={tile.imageUrl || null}
                            onImageUrlChange={(url) => updateTile(i, { imageUrl: url || '' })}
                            galleryUrls={[]}
                            onGalleryUrlsChange={() => {}}
                            coverLabel="Imagen"
                            coverHelp="Cloudinary o archivo. JPEG/PNG/WebP."
                            maxGallery={0}
                          />
                        </div>
                        <label className={labelClass}>
                          Focal X (0–1)
                          <input
                            className={inputClass}
                            value={String(tile.focal || '0.5,0.5').split(',')[0]}
                            onChange={(e) => {
                              const y = String(tile.focal || '0.5,0.5').split(',')[1] || '0.5'
                              updateTile(i, { focal: `${e.target.value},${y}` })
                            }}
                          />
                        </label>
                        <label className={labelClass}>
                          Focal Y (0–1)
                          <input
                            className={inputClass}
                            value={String(tile.focal || '0.5,0.5').split(',')[1] || ''}
                            onChange={(e) => {
                              const x = String(tile.focal || '0.5,0.5').split(',')[0] || '0.5'
                              updateTile(i, { focal: `${x},${e.target.value}` })
                            }}
                          />
                        </label>
                      </>
                    ) : null}
                  </div>
                </article>
              ))}
            </div>
          </section>

          <section className="rounded-2xl border border-slate-200 bg-white p-5">
            <h2 className="text-lg font-semibold">Itinerarios sugeridos</h2>
            <p className="text-sm text-slate-500">Lista ordenada de paradas (texto). Vacío = no se muestra en /turismo.</p>
            {(form.itineraries || []).map((it, i) => (
              <div key={it.id || i} className="mt-4 grid gap-3 rounded-xl border border-slate-100 p-3 sm:grid-cols-2">
                <label className={labelClass}>
                  Título
                  <input
                    className={inputClass}
                    value={it.title || ''}
                    onChange={(e) => {
                      const itineraries = [...form.itineraries]
                      itineraries[i] = { ...it, title: e.target.value }
                      setForm({ ...form, itineraries })
                    }}
                  />
                </label>
                <label className={`${labelClass} sm:col-span-2`}>
                  Descripción
                  <textarea
                    className={textareaClass}
                    value={it.description || ''}
                    onChange={(e) => {
                      const itineraries = [...form.itineraries]
                      itineraries[i] = { ...it, description: e.target.value }
                      setForm({ ...form, itineraries })
                    }}
                  />
                </label>
                <label className={`${labelClass} sm:col-span-2`}>
                  Paradas (una por línea)
                  <textarea
                    className={textareaClass}
                    value={(it.stops || []).join('\n')}
                    onChange={(e) => {
                      const itineraries = [...form.itineraries]
                      itineraries[i] = { ...it, stops: e.target.value.split('\n').map((s) => s.trim()).filter(Boolean) }
                      setForm({ ...form, itineraries })
                    }}
                  />
                </label>
              </div>
            ))}
            <button
              type="button"
              className="mt-3 min-h-11 rounded-xl border border-slate-200 px-4 text-sm font-semibold"
              onClick={() =>
                setForm({
                  ...form,
                  itineraries: [
                    ...(form.itineraries || []),
                    { id: `it-${Date.now()}`, title: '', description: '', stops: [] },
                  ],
                })
              }
            >
              Agregar itinerario
            </button>
          </section>

          <section className="rounded-2xl border border-slate-200 bg-white p-5">
            <h2 className="text-lg font-semibold">Información práctica</h2>
            <label className={`${labelClass} mt-3`}>
              Cómo llegar
              <textarea
                className={textareaClass}
                value={form.practical?.howToArrive?.text || ''}
                onChange={(e) => updatePractical('howToArrive.text', e.target.value)}
              />
            </label>
            <label className="mt-2 inline-flex items-center gap-2 text-sm">
              <input
                type="checkbox"
                checked={form.practical?.howToArrive?.pending !== false}
                onChange={(e) => updatePractical('howToArrive.pending', e.target.checked)}
              />
              Marcar como pendiente
            </label>
            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              <label className={labelClass}>
                Contacto · nombre
                <input className={inputClass} value={form.practical?.contact?.name || ''} onChange={(e) => updatePractical('contact.name', e.target.value)} />
              </label>
              <label className={labelClass}>
                Teléfono
                <input className={inputClass} value={form.practical?.contact?.phone || ''} onChange={(e) => updatePractical('contact.phone', e.target.value)} />
              </label>
              <label className={labelClass}>
                Email
                <input className={inputClass} value={form.practical?.contact?.email || ''} onChange={(e) => updatePractical('contact.email', e.target.value)} />
              </label>
              <label className={labelClass}>
                Horario
                <input className={inputClass} value={form.practical?.contact?.hours || ''} onChange={(e) => updatePractical('contact.hours', e.target.value)} />
              </label>
            </div>
            <label className="mt-2 inline-flex items-center gap-2 text-sm">
              <input
                type="checkbox"
                checked={form.practical?.contact?.pending !== false}
                onChange={(e) => updatePractical('contact.pending', e.target.checked)}
              />
              Contacto pendiente
            </label>
            <label className={`${labelClass} mt-4`}>
              Datos útiles (uno por línea)
              <textarea
                className={textareaClass}
                value={(form.practical?.useful?.items || []).join('\n')}
                onChange={(e) =>
                  updatePractical(
                    'useful.items',
                    e.target.value.split('\n').map((s) => s.trim()).filter(Boolean),
                  )
                }
              />
            </label>
            <label className="mt-2 inline-flex items-center gap-2 text-sm">
              <input
                type="checkbox"
                checked={form.practical?.useful?.pending !== false}
                onChange={(e) => updatePractical('useful.pending', e.target.checked)}
              />
              Datos útiles pendientes
            </label>
          </section>

          <div className="flex flex-wrap gap-3">
            <button type="submit" disabled={saving} className="min-h-11 rounded-xl bg-sky-700 px-5 text-sm font-semibold text-white">
              {saving ? 'Guardando…' : 'Guardar'}
            </button>
            <Link to={ROUTES.adminTourismPlaces} className="inline-flex min-h-11 items-center text-sm font-semibold text-sky-800">
              Ir a atractivos
            </Link>
          </div>
        </form>
      )}
    </AdminPageShell>
  )
}
