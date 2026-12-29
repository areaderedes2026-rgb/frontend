import { useState } from 'react'
import { Link, useLocation, useSearchParams } from 'react-router-dom'
import { Download, Trash2 } from 'lucide-react'
import { SearchField } from '../../components/admin/SearchField.jsx'
import { CivicAdminPage } from '../../components/admin/civic/CivicAdminPage.jsx'
import { CategoryIcon } from '../../components/civic/CategoryIcon.jsx'
import { ReportStatus } from '../../components/civic/ReportStatus.jsx'
import { ConfirmDialog } from '../../components/ui/ConfirmDialog.jsx'
import { REPORT_STATUSES } from '../../data/civicCatalog.js'
import { foldText } from '../../data/neighborhoodsContent.js'
import { useLoaded } from '../../hooks/useLoaded.js'
import { reportsAdmin } from '../../services/civicService.js'
import { fetchNeighborhoodsContent } from '../../services/neighborhoodsService.js'
import { shortDay } from '../../utils/civicText.js'
import { ROUTES } from '../../utils/constants.js'
import { formatEventTime } from '../../utils/eventTime.js'
import { getResponsiveMediaImage } from '../../utils/imageUrl.js'
import '../../components/civic/participa.css'

const PAGE = 40

async function load() {
  // Sin los nombres de los barrios la bandeja sirve igual.
  const [reports, { neighborhoods }] = await Promise.all([reportsAdmin.list(), fetchNeighborhoodsContent().catch(() => ({ neighborhoods: [] }))])
  return { reports, neighborhoods }
}

export function AdminCivicReports() {
  const { state, search } = useLocation()
  const [params, setParams] = useSearchParams()
  const { data, loading, error, reload, setData } = useLoaded(load)
  const [toast, setToast] = useState(() => (state?.flash ? { variant: 'success', message: state.flash } : null))
  const [target, setTarget] = useState(null)
  const [busy, setBusy] = useState('')
  const [limit, setLimit] = useState(PAGE)

  const reports = data?.reports || []
  const hoodName = (id) => data?.neighborhoods.find((hood) => hood.id === id)?.name || ''
  const unique = (list) => [...new Map(list).entries()].sort((a, b) => a[1].localeCompare(b[1], 'es'))
  const types = unique(reports.map((r) => [r.categorySlug, r.categoryName || r.categorySlug]))
  const hoods = unique(reports.filter((r) => hoodName(r.neighborhoodId)).map((r) => [r.neighborhoodId, hoodName(r.neighborhoodId)]))

  const query = params.get('q') || ''
  const status = REPORT_STATUSES.some((s) => s.id === params.get('estado')) ? params.get('estado') : ''
  const type = params.get('tipo') || ''
  const hood = params.get('barrio') || ''
  const setParam = (key, value) => {
    setLimit(PAGE)
    // Se parte de la barra de direcciones, que ya tiene el cambio anterior aunque falte dibujarlo.
    const next = new URLSearchParams(window.location.search)
    if (value) next.set(key, value)
    else next.delete(key)
    setParams(next, { replace: true })
  }

  const terms = foldText(query).split(/\s+/).filter(Boolean)
  const matching = reports.filter((r) => {
    if (type && r.categorySlug !== type) return false
    if (hood && r.neighborhoodId !== hood) return false
    const text = foldText([r.code, r.categoryName, r.address, r.description, r.contactName, r.contactPhone, r.contactEmail, hoodName(r.neighborhoodId)].join(' '))
    return terms.every((term) => text.includes(term))
  })
  const shown = status ? matching.filter((r) => r.status === status) : matching

  async function download() {
    setBusy('csv')
    try {
      const href = URL.createObjectURL(await reportsAdmin.csv({ status, categorySlug: type, neighborhoodId: hood }))
      const link = Object.assign(document.createElement('a'), { href, download: 'reportes.csv' })
      link.click()
      setTimeout(() => URL.revokeObjectURL(href), 1000)
    } catch (e) {
      setToast({ variant: 'error', message: e.message })
    }
    setBusy('')
  }

  async function confirmDelete() {
    setBusy('delete')
    try {
      await reportsAdmin.remove(target.id)
      setData((prev) => ({ reports: prev.reports.filter((r) => r.id !== target.id) }))
      setToast({ variant: 'success', message: 'Reporte eliminado.' })
      setTarget(null)
    } catch (e) {
      setToast({ variant: 'error', message: e.message })
    }
    setBusy('')
  }

  return (
    <CivicAdminPage
      loading={loading}
      error={error}
      onRetry={reload}
      toast={toast}
      onToastEnd={setToast}
      action={
        reports.length ? (
          <button type="button" className="na-btn" disabled={busy === 'csv'} title="Se abre con Excel" onClick={download}>
            <Download size={17} aria-hidden /> {busy === 'csv' ? 'Descargando…' : 'Descargar planilla'}
          </button>
        ) : null
      }
    >
      <ConfirmDialog
        open={Boolean(target)}
        onClose={() => setTarget(null)}
        title="¿Eliminar este reporte?"
        description={`Se borra ${target?.code} y quien lo envió ya no lo va a poder seguir. No se puede deshacer. Si no corresponde al municipio, conviene marcarlo como «No corresponde».`}
        confirmLabel="Eliminar"
        loading={busy === 'delete'}
        onConfirm={confirmDelete}
      />
      {reports.length ? (
        <div className="na-stack">
          <div className="na-chips" role="group" aria-label="Estado">
            <button type="button" aria-pressed={!status} onClick={() => setParam('estado', '')}>
              Todos <small>{matching.length}</small>
            </button>
            {REPORT_STATUSES.map((s) => (
              <button key={s.id} type="button" aria-pressed={status === s.id} onClick={() => setParam('estado', status === s.id ? '' : s.id)}>
                {s.label} <small>{matching.filter((r) => r.status === s.id).length}</small>
              </button>
            ))}
          </div>
          <div className="na-filters na-filters--civic">
            <label className="na-label">
              Buscar
              <SearchField value={query} placeholder="Número, dirección, texto o vecino" onChange={(value) => setParam('q', value)} />
            </label>
            <label className="na-label">
              Tipo
              <select className="na-input" value={type} onChange={(event) => setParam('tipo', event.target.value)}>
                <option value="">Todos</option>
                {types.map(([slug, name]) => (
                  <option key={slug} value={slug}>
                    {name}
                  </option>
                ))}
              </select>
            </label>
            <label className="na-label">
              Barrio
              <select className="na-input" value={hood} onChange={(event) => setParam('barrio', event.target.value)}>
                <option value="">Todos</option>
                {hoods.map(([id, name]) => (
                  <option key={id} value={id}>
                    {name}
                  </option>
                ))}
              </select>
            </label>
          </div>
          <p className="na-count" role="status">
            {shown.length} {shown.length === 1 ? 'reporte' : 'reportes'}, del más nuevo al más viejo.
          </p>
          {shown.length ? (
            <ul className="na-card na-rows">
              {shown.slice(0, limit).map((r) => (
                <li key={r.id}>
                  <div className="na-row na-row--civic">
                    {r.photos[0] ? (
                      <img className="na-thumb" src={getResponsiveMediaImage(r.photos[0], { widths: [240], fallbackWidth: 240 }).src} alt="" loading="lazy" />
                    ) : (
                      <span className="na-thumb na-ico">
                        <CategoryIcon name={r.categoryIcon} className="h-6 w-6" />
                      </span>
                    )}
                    <div className="na-grow">
                      <p className="na-row__title">
                        <Link to={ROUTES.adminCivicReport(r.id)} state={{ search }} className="na-clamp">
                          {[r.categoryName || 'Reporte', r.address || r.description].filter(Boolean).join(' · ')}
                        </Link>
                      </p>
                      <p className="na-row__meta">
                        <ReportStatus status={r.status} />
                        <span>{r.code}</span>
                        <span>
                          {shortDay(r.createdAt)}, {formatEventTime(r.createdAt)}
                        </span>
                        {hoodName(r.neighborhoodId) ? <span>{hoodName(r.neighborhoodId)}</span> : null}
                        {r.contactPhone || r.contactEmail ? <span>Dejó contacto</span> : null}
                      </p>
                    </div>
                    <div className="na-row-actions">
                      <button type="button" className="na-icon" aria-label={`Eliminar ${r.code}`} title="Eliminar" onClick={() => setTarget(r)}>
                        <Trash2 size={18} aria-hidden />
                      </button>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          ) : (
            <div className="na-card na-empty">
              <h2>Nada coincide con esos filtros</h2>
              <button type="button" className="na-btn" onClick={() => setParams({}, { replace: true })}>
                Quitar los filtros
              </button>
            </div>
          )}
          {shown.length > limit ? (
            <div className="na-more-btn">
              <button type="button" className="na-btn" onClick={() => setLimit(limit + PAGE)}>
                Ver más
              </button>
            </div>
          ) : null}
        </div>
      ) : (
        <div className="na-card na-empty">
          <h2>Todavía no llegó ningún reporte</h2>
          <p>Cuando un vecino envíe uno desde el sitio, aparece acá.</p>
        </div>
      )}
    </CivicAdminPage>
  )
}
