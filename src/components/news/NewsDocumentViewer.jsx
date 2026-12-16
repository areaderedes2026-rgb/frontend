import { resolveMediaUrl } from '../../utils/imageUrl.js'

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

function embedUrlFor(url) {
  const href = resolveMediaUrl(url) || String(url || '').trim()
  if (!href) return ''
  if (isDriveUrl(href)) {
    const id = driveFileId(href)
    return id ? `https://drive.google.com/file/d/${id}/preview` : href
  }
  const joiner = href.includes('#') ? '&' : '#'
  return `${href}${joiner}toolbar=1&navpanes=0`
}

export function NewsDocumentViewer({ attachments = [] }) {
  const items = (Array.isArray(attachments) ? attachments : []).filter((item) =>
    String(item?.url || '').trim(),
  )
  if (!items.length) return null

  return (
    <section id="documentos-noticia" className="mt-8 scroll-mt-24 sm:mt-9 sm:scroll-mt-28">
      <div className="rounded-2xl border border-[#ddd7ca] bg-[#fcfcfa] p-4 shadow-sm sm:p-6">
        <h2 className="news-editorial-section-label text-[#4b505a]">Folleto y documentos</h2>
        <ul className="mt-4 space-y-5">
          {items.map((file, index) => {
            const href = openUrlFor(file.url)
            const embedSrc = embedUrlFor(file.url)
            const label = String(file.label || '').trim() || 'Folleto'
            const drive = isDriveUrl(file.url)
            return (
              <li key={`${href}-${index}`} className="min-w-0">
                <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                  <div className="min-w-0">
                    <p className="text-base font-semibold leading-snug text-slate-900">{label}</p>
                    <p className="mt-0.5 text-xs leading-relaxed text-slate-500 sm:text-sm">
                      {drive
                        ? 'Mirá el documento acá o abrilo en Google Drive.'
                        : 'Mirá el PDF acá. En el celular también podés abrirlo a pantalla completa.'}
                    </p>
                  </div>
                  <a
                    href={href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-12 w-full shrink-0 items-center justify-center rounded-xl bg-sky-700 px-4 text-sm font-semibold text-white transition hover:bg-sky-800 sm:min-h-11 sm:w-auto"
                  >
                    Ver folleto
                  </a>
                </div>
                <div className="mt-3 overflow-hidden rounded-xl border border-[#ddd7ca] bg-white">
                  <iframe
                    title={label}
                    src={embedSrc}
                    className="block h-[min(78dvh,34rem)] w-full border-0 sm:h-[min(80dvh,46rem)]"
                    allow="fullscreen"
                    loading="lazy"
                  />
                </div>
              </li>
            )
          })}
        </ul>
      </div>
    </section>
  )
}
