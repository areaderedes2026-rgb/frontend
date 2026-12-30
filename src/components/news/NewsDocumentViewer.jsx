import { useCallback, useEffect, useId, useState } from 'react'
import { downloadPdf } from '../../utils/downloadPdf.js'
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
    <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" aria-hidden>
      <path
        d="M8 4.5h5.2L17.5 8.8V19a1.5 1.5 0 0 1-1.5 1.5H8A1.5 1.5 0 0 1 6.5 19V6A1.5 1.5 0 0 1 8 4.5Z"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinejoin="round"
      />
      <path d="M13 4.5V9h4.5" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" />
    </svg>
  )
}

function ArrowGlyph() {
  return (
    <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" aria-hidden>
      <path
        d="M5 12h14M13 6l6 6-6 6"
        stroke="currentColor"
        strokeWidth="1.7"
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

export function DocumentPreviewDialog({ file, onClose }) {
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
            onClick={(event) => {
              // Los subidos al panel no tienen extensión: abiertos directo, bajan un archivo que no se puede abrir.
              if (drive || /\.pdf($|\?)/i.test(href)) return
              event.preventDefault()
              downloadPdf(href, label).catch(() => window.open(href, '_blank', 'noopener'))
            }}
            className="inline-flex min-h-10 shrink-0 items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 text-xs font-semibold text-slate-700 transition hover:border-sky-200 hover:bg-sky-50 hover:text-sky-900 sm:text-sm"
          >
            <ExternalGlyph />
            {drive || /\.pdf($|\?)/i.test(href) ? (
              <>
                <span className="hidden sm:inline">Abrir en pestaña nueva</span>
                <span className="sm:hidden">Abrir</span>
              </>
            ) : (
              'Descargar'
            )}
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
    <section id="documentos-noticia" className="mt-8 scroll-mt-24 sm:mt-10 sm:scroll-mt-28">
      <div className="border-y border-slate-200/90 py-5 sm:py-6">
        <h2 className="news-editorial-section-label text-slate-400">Documento</h2>
        <ul className="mt-1 divide-y divide-slate-100">
          {items.map((file, index) => {
            const label = String(file.label || '').trim() || 'Folleto'
            const kind = isDriveUrl(file.url) ? 'Google Drive' : 'PDF'
            return (
              <li key={`${file.url}-${index}`}>
                <button
                  type="button"
                  onClick={() => setOpenFile(file)}
                  aria-label={`Ver ${label}`}
                  className="group flex min-h-14 w-full items-center gap-3.5 py-3.5 text-left transition sm:gap-4 sm:py-4"
                >
                  <span
                    className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-slate-200 text-slate-500 transition group-hover:border-sky-200 group-hover:text-sky-800"
                    aria-hidden
                  >
                    <PdfGlyph />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-[15px] font-medium tracking-tight text-slate-900 sm:text-base">
                      {label}
                    </span>
                    <span className="mt-0.5 block text-xs text-slate-400">{kind}</span>
                  </span>
                  <span className="inline-flex shrink-0 items-center gap-1 text-sm font-semibold text-sky-800 transition group-hover:text-[#0f1319]">
                    Ver
                    <ArrowGlyph />
                  </span>
                </button>
              </li>
            )
          })}
        </ul>
      </div>
      {openFile ? <DocumentPreviewDialog file={openFile} onClose={closePreview} /> : null}
    </section>
  )
}
