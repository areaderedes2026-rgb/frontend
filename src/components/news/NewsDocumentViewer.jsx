import { useCallback, useEffect, useId, useState } from 'react'
import { resolveMediaUrl } from '../../utils/imageUrl.js'
import { PdfFitViewer } from './PdfFitViewer.jsx'

function driveFileId(url) {
  const raw = String(url || '').trim()
  const byPath = raw.match(/\/d\/([a-zA-Z0-9_-]+)/)
  if (byPath) return byPath[1]
  const byQuery = raw.match(/[?&]id=([a-zA-Z0-9_-]+)/)
  return byQuery ? byQuery[1] : ''
}

function isDriveUrl(url) {
  return /drive\.google\.com/i.test(String(url || ''))
}

function openUrlFor(url) {
  const href = resolveMediaUrl(url) || String(url || '').trim()
  if (!href) return ''
  if (isDriveUrl(href)) {
    const id = driveFileId(href)
    return id ? `https://drive.google.com/file/d/${id}/view` : href
  }
  return href
}

function drivePreviewUrl(url) {
  const href = resolveMediaUrl(url) || String(url || '').trim()
  const id = driveFileId(href)
  return id ? `https://drive.google.com/file/d/${id}/preview` : href
}

function PdfGlyph() {
  return (
    <svg viewBox="0 0 24 24" className="h-7 w-7" fill="none" aria-hidden>
      <path
        d="M7 3.75h6.2L18.5 9v11.25A1.75 1.75 0 0 1 16.75 22H7.25A1.75 1.75 0 0 1 5.5 20.25V5.5A1.75 1.75 0 0 1 7.25 3.75H7Z"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinejoin="round"
      />
      <path
        d="M13 3.75V9h5.5"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinejoin="round"
      />
      <path
        d="M8.2 16.2V12.6h1.35c.9 0 1.45.5 1.45 1.25s-.55 1.25-1.45 1.25H8.2m1.35 0 1.5 2.1M12.7 12.6v3.6c0 .9.55 1.45 1.45 1.45s1.45-.55 1.45-1.45v-3.6"
        stroke="currentColor"
        strokeWidth="1.35"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

function CloseGlyph() {
  return (
    <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" aria-hidden>
      <path
        d="M6 6l12 12M18 6 6 18"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
      />
    </svg>
  )
}

function ExternalGlyph() {
  return (
    <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" aria-hidden>
      <path
        d="M14 5h5v5M19 5l-8 8"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M19 13.5V18a1.5 1.5 0 0 1-1.5 1.5H6A1.5 1.5 0 0 1 4.5 18V6.5A1.5 1.5 0 0 1 6 5h4.5"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
      />
    </svg>
  )
}

function DocumentPreviewDialog({ file, onClose }) {
  const titleId = useId()
  const label = String(file?.label || '').trim() || 'Folleto'
  const href = openUrlFor(file?.url)
  const drive = isDriveUrl(file?.url)

  useEffect(() => {
    const prevBody = document.body.style.overflow
    const prevHtml = document.documentElement.style.overflow
    document.body.style.overflow = 'hidden'
    document.documentElement.style.overflow = 'hidden'
    function onKey(e) {
      if (e.key === 'Escape') onClose()
    }
    document.addEventListener('keydown', onKey)
    return () => {
      document.body.style.overflow = prevBody
      document.documentElement.style.overflow = prevHtml
      document.removeEventListener('keydown', onKey)
    }
  }, [onClose])

  return (
    <div
      className="fixed inset-0 z-50 flex items-stretch justify-center bg-[#0f1319]/80 sm:items-center sm:p-5"
      role="dialog"
      aria-modal="true"
      aria-labelledby={titleId}
      onClick={onClose}
    >
      <div
        className="flex h-[100dvh] w-full max-w-[100vw] flex-col overflow-hidden bg-[#fcfcfa] sm:h-[min(92dvh,56rem)] sm:max-w-5xl sm:rounded-2xl sm:shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex shrink-0 items-center gap-2 border-b border-[#ddd7ca] bg-white px-3 py-2.5 pt-[max(0.65rem,env(safe-area-inset-top))] sm:gap-3 sm:px-5 sm:py-3 sm:pt-3">
          <p
            id={titleId}
            className="min-w-0 flex-1 truncate text-sm font-semibold text-slate-900 sm:text-base"
          >
            {label}
          </p>
          <a
            href={href}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-10 shrink-0 items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 text-xs font-semibold text-slate-700 transition hover:border-sky-200 hover:bg-sky-50 hover:text-sky-900 sm:text-sm"
          >
            <ExternalGlyph />
            <span className="hidden sm:inline">Abrir en pestaña nueva</span>
            <span className="sm:hidden">Abrir</span>
          </a>
          <button
            type="button"
            onClick={onClose}
            className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-700 transition hover:border-slate-300 hover:bg-slate-50"
            aria-label="Cerrar visor"
          >
            <CloseGlyph />
          </button>
        </div>
        <div className="min-h-0 min-w-0 flex-1 overflow-hidden bg-slate-200">
          {drive ? (
            <iframe
              title={label}
              src={drivePreviewUrl(file.url)}
              className="block h-full w-full max-w-full border-0 bg-white"
              allow="fullscreen"
            />
          ) : (
            <PdfFitViewer url={href} fallbackHref={href} title={label} />
          )}
        </div>
      </div>
    </div>
  )
}

export function NewsDocumentViewer({ attachments = [] }) {
  const [openFile, setOpenFile] = useState(null)
  const closePreview = useCallback(() => setOpenFile(null), [])
  const items = (Array.isArray(attachments) ? attachments : []).filter((item) =>
    String(item?.url || '').trim(),
  )
  if (!items.length) return null

  return (
    <section id="documentos-noticia" className="mt-8 scroll-mt-24 sm:mt-9 sm:scroll-mt-28">
      <div className="rounded-2xl border border-[#ddd7ca] bg-[#fcfcfa] p-4 shadow-sm sm:p-6">
        <h2 className="news-editorial-section-label text-[#4b505a]">Folleto y documentos</h2>
        <ul className="mt-4 space-y-3">
          {items.map((file, index) => {
            const label = String(file.label || '').trim() || 'Folleto'
            return (
              <li key={`${file.url}-${index}`}>
                <article className="flex flex-col gap-4 rounded-2xl border border-[#ddd7ca] bg-white p-4 sm:flex-row sm:items-center sm:gap-5 sm:p-5">
                  <div
                    className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-sky-700 text-white shadow-sm"
                    aria-hidden
                  >
                    <PdfGlyph />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="text-base font-semibold leading-snug text-slate-900">{label}</p>
                    <p className="mt-1 text-sm leading-relaxed text-slate-500">
                      Documento adjunto. Tocá el botón para verlo.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setOpenFile(file)}
                    className="inline-flex min-h-12 w-full shrink-0 items-center justify-center rounded-xl bg-sky-700 px-5 text-sm font-semibold text-white transition hover:bg-sky-800 sm:min-h-11 sm:w-auto"
                  >
                    Ver folleto
                  </button>
                </article>
              </li>
            )
          })}
        </ul>
      </div>
      {openFile ? <DocumentPreviewDialog file={openFile} onClose={closePreview} /> : null}
    </section>
  )
}
