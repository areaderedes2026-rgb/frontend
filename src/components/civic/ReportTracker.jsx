import { useEffect, useState } from 'react'
import { useReport } from '../../hooks/useCivic.js'
import { fetchCivicReport } from '../../services/civicService.js'
import { forgetMyReport, listMyReports } from '../../utils/civicStorage.js'
import { shortDay } from '../../utils/civicText.js'
import { NewsCoverMedia } from '../news/NewsCoverMedia.jsx'
import { NewsIcon } from '../news/NewsIcon.jsx'
import { ReportSearch } from './ReportSearch.jsx'
import { ReportStatus } from './ReportStatus.jsx'

const MAX_MINE = 6

/** Lo que contestó el municipio, de lo más nuevo a lo más viejo. */
function answersOf(report) {
  const told = (report.history || []).filter((step) => step.message).reverse()
  if (told.length) return told
  const message = report.status === 'dismissed' ? report.dismissedReason : report.publicReply
  return message ? [{ message, at: report.updatedAt }] : []
}

function Found({ report }) {
  const answers = answersOf(report)
  return (
    <article className="cv-found">
      <div className="cv-found__h">
        <h3>{report.categoryName || 'Reporte'}</h3>
        <ReportStatus status={report.status} />
      </div>
      <p className="nt-meta">
        <span>{report.code}</span>
        <i className="nt-dot" />
        <span>Recibido {shortDay(report.createdAt)}</span>
        {report.neighborhoodName ? (
          <>
            <i className="nt-dot" />
            <span>{report.neighborhoodName}</span>
          </>
        ) : null}
      </p>
      {answers.length ? (
        <ul className="cv-answers">
          {answers.map((answer, i) => (
            <li key={i}>
              <p>{answer.message}</p>
              <small>Municipalidad de Trancas · {shortDay(answer.at)}</small>
            </li>
          ))}
        </ul>
      ) : (
        <p className="cv-found__none">Todavía no hay novedades. Volvé a mirar en unos días.</p>
      )}
      {report.resolutionPhoto && report.status === 'resolved' ? (
        <figure className="cv-found__photo">
          <div>
            <NewsCoverMedia imageUrl={report.resolutionPhoto} className="nt-fill" sizes="(min-width: 1024px) 560px, 92vw" />
          </div>
          <figcaption>Así quedó</figcaption>
        </figure>
      ) : null}
    </article>
  )
}

/** Los reportes enviados desde este dispositivo, con su estado. */
function MyReports({ mine, code, onSearch, onForget }) {
  const [status, setStatus] = useState({})
  const codes = mine.map((item) => item.code).join()

  useEffect(() => {
    let cancelled = false
    for (const one of codes.split(',')) {
      fetchCivicReport(one)
        .then((report) => !cancelled && report && setStatus((prev) => ({ ...prev, [one]: report.status })))
        .catch(() => {})
    }
    return () => {
      cancelled = true
    }
  }, [codes])

  return (
    <div className="cv-mine">
      <h3>Mis reportes</h3>
      <ul>
        {mine.map((item) => (
          <li key={item.code} data-on={item.code === code || undefined}>
            <button type="button" className="cv-mine__go" onClick={() => onSearch(item.code)}>
              <span>
                <b>{item.categoryName || 'Reporte'}</b>
                <small>{item.code}</small>
              </span>
              {status[item.code] ? <ReportStatus status={status[item.code]} /> : null}
            </button>
            <button type="button" className="cv-mine__x" aria-label={`Quitar ${item.code} de esta lista`} onClick={() => onForget(item.code)}>
              <NewsIcon name="close" size={14} />
            </button>
          </li>
        ))}
      </ul>
      <p className="cv-hint">La lista se guarda solo en este dispositivo.</p>
    </div>
  )
}

export function ReportTracker({ code = '', onSearch }) {
  const { status, report, retry } = useReport(code)
  const [mine, setMine] = useState(() => listMyReports().slice(0, MAX_MINE))

  function forget(gone) {
    forgetMyReport(gone)
    setMine(listMyReports().slice(0, MAX_MINE))
  }

  return (
    <div className="cv-track">
      <ReportSearch code={code} onSearch={(next) => (next === code ? retry() : onSearch(next))} />
      <div role="status">
        {status === 'loading' ? (
          <div className="cv-found" aria-label="Buscando el reporte">
            <span className="nt-sk nt-sk--line" style={{ width: '60%', height: 22 }} />
            <span className="nt-sk nt-sk--line" style={{ width: '85%' }} />
          </div>
        ) : null}
        {status === 'ready' ? <Found report={report} /> : null}
        {status === 'missing' ? <p className="cv-msg">No encontramos el reporte {code}. Revisá que el número esté bien escrito.</p> : null}
        {status === 'error' ? (
          <div className="cv-msg">
            <p>No pudimos buscar el reporte. Revisá tu conexión.</p>
            <button type="button" className="nt-btn nt-btn--ink" onClick={retry}>
              Reintentar
            </button>
          </div>
        ) : null}
      </div>
      {mine.length ? <MyReports mine={mine} code={code} onSearch={onSearch} onForget={forget} /> : null}
    </div>
  )
}
