import { useState } from 'react'
import { fetchCivicReport } from '../../services/civicService.js'
import { statusLabel } from '../../data/civicStatus.js'
import { StatusStepper } from './StatusStepper.jsx'

function formatDate(value) {
  if (!value) return ''
  const d = new Date(value)
  if (Number.isNaN(d.getTime())) return ''
  return new Intl.DateTimeFormat('es-AR', { dateStyle: 'medium', timeStyle: 'short' }).format(d)
}

export function ReportTracker({ initialCode = '', compact = false }) {
  const [code, setCode] = useState(initialCode)
  const [report, setReport] = useState(null)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  async function onSearch(e) {
    e?.preventDefault()
    const value = String(code || '').trim().toUpperCase()
    if (!/^R-\d{4}-\d{5}$/i.test(value)) {
      setError('Ingresá el número con el formato R-2026-00000.')
      setReport(null)
      return
    }
    setBusy(true)
    setError('')
    try {
      const data = await fetchCivicReport(value)
      setReport(data)
    } catch (err) {
      setReport(null)
      setError(err.message || 'No encontramos ese reporte.')
    } finally {
      setBusy(false)
    }
  }

  return (
    <div>
      <form onSubmit={onSearch} className={`flex gap-2 ${compact ? 'flex-col min-[480px]:flex-row' : 'flex-col min-[520px]:flex-row'}`}>
        <label className="min-w-0 flex-1">
          <span className="sr-only">Número de reporte</span>
          <input
            value={code}
            onChange={(e) => setCode(e.target.value.toUpperCase())}
            placeholder="N.º de reporte"
            className="min-h-11 w-full rounded-full border border-city-border bg-white px-4 text-base"
            autoComplete="off"
          />
        </label>
        <button
          type="submit"
          disabled={busy}
          className="inline-flex min-h-11 items-center justify-center rounded-full bg-city-ink px-5 text-sm font-semibold text-white disabled:opacity-60"
        >
          {busy ? 'Buscando…' : 'Seguí tu reporte'}
        </button>
      </form>
      {error ? <p className="mt-2 text-sm text-red-700">{error}</p> : null}
      {report ? (
        <div className="mt-4 rounded-2xl bg-white p-4">
          <p className="text-sm font-bold text-city-ink">
            {report.code} · {report.categoryName || report.categorySlug}
          </p>
          <p className="mt-1 text-[13px] text-city-muted">
            {statusLabel(report.status)} · Actualizado {formatDate(report.updatedAt)}
          </p>
          <div className="mt-3">
            <StatusStepper status={report.status} dismissedReason={report.dismissedReason} />
          </div>
          {report.publicReply ? <p className="mt-3 text-sm text-city-ink">{report.publicReply}</p> : null}
          {report.resolutionPhoto ? (
            <img src={report.resolutionPhoto} alt="Foto de resolución" className="mt-3 max-h-48 rounded-2xl object-cover" />
          ) : null}
        </div>
      ) : null}
    </div>
  )
}
