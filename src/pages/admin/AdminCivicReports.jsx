import { useEffect, useMemo, useState } from 'react'
import 'leaflet/dist/leaflet.css'
import { MapContainer, Marker, TileLayer } from 'react-leaflet'
import { AdminPageShell } from '../../components/admin/AdminPageShell.jsx'
import { MAP_TILES } from '../../data/mapCatalog.js'
import { REPORT_STATUS_STEPS, statusColor, statusLabel } from '../../data/civicStatus.js'
import { getMapPinIcon } from '../../components/map/mapPinIcons.js'
import {
  downloadCivicReportsCsv,
  fetchAdminCivicReports,
  patchAdminCivicReport,
} from '../../services/civicService.js'
import { buildWhatsAppUrl, openWhatsAppUrl } from '../../utils/whatsapp.js'

const ALL_STATUSES = [...REPORT_STATUS_STEPS.map((s) => s.id), 'dismissed']

export function AdminCivicReports() {
  const [reports, setReports] = useState([])
  const [filters, setFilters] = useState({ status: '', categorySlug: '', neighborhoodId: '' })
  const [view, setView] = useState('list')
  const [selected, setSelected] = useState(null)
  const [error, setError] = useState('')
  const [saving, setSaving] = useState(false)

  async function load() {
    try {
      setReports(await fetchAdminCivicReports(filters))
    } catch (e) {
      setError(e.message || 'No se pudieron cargar los reportes.')
    }
  }

  useEffect(() => {
    void load()
  }, [filters.status, filters.categorySlug, filters.neighborhoodId])

  const selectedFull = selected

  async function savePatch(body) {
    if (!selectedFull) return
    setSaving(true)
    try {
      const data = await patchAdminCivicReport(selectedFull.id, body)
      setSelected(data.report)
      setReports((list) => list.map((r) => (r.id === data.report.id ? data.report : r)))
    } catch (e) {
      setError(e.message)
    } finally {
      setSaving(false)
    }
  }

  const center = useMemo(() => {
    const r = reports[0]
    return r ? [r.lat, r.lng] : [-26.2312, -65.2818]
  }, [reports])

  return (
    <AdminPageShell title="Bandeja de reportes" subtitle="Pedidos de vecinos con foto y ubicación." maxWidthClass="max-w-6xl">
      {error ? <p className="mb-3 text-sm text-red-700">{error}</p> : null}
      <div className="mb-4 flex flex-wrap gap-2">
        <select className="news-select-minimal min-h-11" value={filters.status} onChange={(e) => setFilters((f) => ({ ...f, status: e.target.value }))}>
          <option value="">Todos los estados</option>
          {ALL_STATUSES.map((s) => (
            <option key={s} value={s}>{statusLabel(s)}</option>
          ))}
        </select>
        <button type="button" className="min-h-11 rounded-xl border px-3 text-sm" onClick={() => setView(view === 'list' ? 'map' : 'list')}>
          {view === 'list' ? 'Ver mapa' : 'Ver lista'}
        </button>
        <button type="button" className="min-h-11 rounded-xl border px-3 text-sm" onClick={() => void downloadCivicReportsCsv(filters)}>
          Exportar CSV
        </button>
      </div>

      {view === 'map' ? (
        <div className="h-[420px] overflow-hidden rounded-2xl">
          <MapContainer center={center} zoom={13} className="h-full w-full">
            <TileLayer url={MAP_TILES.url} attribution={MAP_TILES.attribution} />
            {reports.map((r) => (
              <Marker
                key={r.id}
                position={[r.lat, r.lng]}
                icon={getMapPinIcon(statusColor(r.status), 'cone')}
                eventHandlers={{ click: () => setSelected(r) }}
              />
            ))}
          </MapContainer>
        </div>
      ) : (
        <div className="overflow-x-auto rounded-2xl border bg-white">
          <table className="min-w-full text-sm">
            <thead>
              <tr className="border-b text-left text-slate-500">
                <th className="px-3 py-2">Código</th>
                <th className="px-3 py-2">Estado</th>
                <th className="px-3 py-2">Categoría</th>
                <th className="px-3 py-2">Barrio</th>
                <th className="px-3 py-2">Fecha</th>
              </tr>
            </thead>
            <tbody>
              {reports.map((r) => (
                <tr key={r.id} className="cursor-pointer border-b hover:bg-slate-50" onClick={() => setSelected(r)}>
                  <td className="px-3 py-2 font-semibold">{r.code}</td>
                  <td className="px-3 py-2">{statusLabel(r.status)}</td>
                  <td className="px-3 py-2">{r.categoryName}</td>
                  <td className="px-3 py-2">{r.neighborhoodId || '—'}</td>
                  <td className="px-3 py-2">{r.createdAt ? new Date(r.createdAt).toLocaleString('es-AR') : ''}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {selectedFull ? (
        <div className="mt-6 grid gap-4 rounded-2xl border bg-white p-4 min-[900px]:grid-cols-2">
          <div>
            <h3 className="text-lg font-bold">{selectedFull.code}</h3>
            <p className="text-sm text-slate-600">{selectedFull.address}</p>
            <div className="mt-3 flex flex-wrap gap-2">
              {(selectedFull.photos || []).map((u) => (
                <img key={u} src={u} alt="" className="h-24 w-24 rounded-xl object-cover" />
              ))}
            </div>
            <p className="mt-3 text-sm">{selectedFull.description}</p>
            {(selectedFull.contactName || selectedFull.contactPhone || selectedFull.contactEmail) ? (
              <div className="mt-3 rounded-xl bg-slate-50 p-3 text-sm">
                <p className="font-semibold">Contacto (solo panel)</p>
                <p>{selectedFull.contactName}</p>
                <p>{selectedFull.contactPhone}</p>
                <p>{selectedFull.contactEmail}</p>
                {selectedFull.contactPhone ? (
                  <button
                    type="button"
                    className="mt-2 min-h-11 rounded-xl bg-emerald-50 px-3 font-semibold text-emerald-900"
                    onClick={() => {
                      const url = buildWhatsAppUrl(
                        selectedFull.contactPhone,
                        `Hola ${selectedFull.contactName || ''}, te escribimos de la Municipalidad de Trancas por tu reporte ${selectedFull.code}. Estado: ${statusLabel(selectedFull.status)}.`,
                      )
                      openWhatsAppUrl(url)
                    }}
                  >
                    Avisar por WhatsApp
                  </button>
                ) : null}
              </div>
            ) : null}
          </div>
          <form
            className="space-y-3"
            onSubmit={(e) => {
              e.preventDefault()
              const fd = new FormData(e.currentTarget)
              void savePatch({
                status: fd.get('status'),
                assignedArea: fd.get('assignedArea'),
                publicReply: fd.get('publicReply'),
                internalNotes: fd.get('internalNotes'),
                dismissedReason: fd.get('dismissedReason'),
                resolutionPhoto: fd.get('resolutionPhoto'),
              })
            }}
          >
            <label className="block text-sm font-semibold">
              Estado
              <select name="status" defaultValue={selectedFull.status} className="mt-1 min-h-11 w-full rounded-xl border px-2">
                {ALL_STATUSES.map((s) => (
                  <option key={s} value={s}>{statusLabel(s)}</option>
                ))}
              </select>
            </label>
            <label className="block text-sm font-semibold">
              Área asignada
              <input name="assignedArea" defaultValue={selectedFull.assignedArea} className="mt-1 min-h-11 w-full rounded-xl border px-3" />
            </label>
            <label className="block text-sm font-semibold">
              Respuesta pública
              <textarea name="publicReply" defaultValue={selectedFull.publicReply} rows={3} className="mt-1 w-full rounded-xl border px-3 py-2" />
            </label>
            <label className="block text-sm font-semibold">
              Notas internas
              <textarea name="internalNotes" defaultValue={selectedFull.internalNotes} rows={2} className="mt-1 w-full rounded-xl border px-3 py-2" />
            </label>
            <label className="block text-sm font-semibold">
              Motivo (si no corresponde)
              <input name="dismissedReason" defaultValue={selectedFull.dismissedReason} className="mt-1 min-h-11 w-full rounded-xl border px-3" />
            </label>
            <label className="block text-sm font-semibold">
              Foto de resolución (URL)
              <input name="resolutionPhoto" defaultValue={selectedFull.resolutionPhoto} className="mt-1 min-h-11 w-full rounded-xl border px-3" />
            </label>
            <button type="submit" disabled={saving} className="min-h-11 rounded-xl bg-sky-700 px-4 text-sm font-semibold text-white">
              {saving ? 'Guardando…' : 'Guardar cambios'}
            </button>
          </form>
        </div>
      ) : null}
    </AdminPageShell>
  )
}
