import { useEffect, useRef, useState } from 'react'

function Spinner() {
  return (
    <span
      className="inline-block h-6 w-6 animate-spin rounded-full border-2 border-slate-300 border-t-sky-700"
      aria-hidden
    />
  )
}

export function PdfFitViewer({ url, fallbackHref, title = 'Documento PDF' }) {
  const hostRef = useRef(null)
  const [status, setStatus] = useState('loading')
  const src = String(url || '').trim()

  useEffect(() => {
    if (!src) {
      setStatus('error')
      return undefined
    }

    let cancelled = false
    let drawId = 0
    let pdfDoc = null
    let resizeTimer = 0
    let lastWidth = 0
    let raf = 0

    async function ensurePdf(pdfjsLib) {
      if (pdfDoc) return pdfDoc
      pdfDoc = await pdfjsLib.getDocument({
        url: src,
        withCredentials: false,
        disableRange: true,
        disableStream: true,
        disableAutoFetch: true,
      }).promise
      return pdfDoc
    }

    async function draw(width) {
      const id = ++drawId
      const host = hostRef.current
      const cssWidth = Math.floor(width)
      if (!host || cssWidth < 80) return
      lastWidth = cssWidth
      setStatus('loading')
      try {
        const pdfjsLib = await import('pdfjs-dist')
        const workerMod = await import('pdfjs-dist/build/pdf.worker.min.mjs?url')
        pdfjsLib.GlobalWorkerOptions.workerSrc = workerMod.default
        const doc = await ensurePdf(pdfjsLib)
        if (cancelled || id !== drawId) return

        const dpr = Math.min(window.devicePixelRatio || 1, 2)
        host.replaceChildren()

        for (let pageNumber = 1; pageNumber <= doc.numPages; pageNumber += 1) {
          const page = await doc.getPage(pageNumber)
          if (cancelled || id !== drawId) return
          const unscaled = page.getViewport({ scale: 1 })
          const scale = cssWidth / unscaled.width
          const viewport = page.getViewport({ scale })
          const canvas = document.createElement('canvas')
          canvas.width = Math.max(1, Math.floor(viewport.width * dpr))
          canvas.height = Math.max(1, Math.floor(viewport.height * dpr))
          canvas.style.width = `${Math.floor(viewport.width)}px`
          canvas.style.height = `${Math.floor(viewport.height)}px`
          canvas.style.display = 'block'
          canvas.style.maxWidth = '100%'
          canvas.setAttribute('aria-label', `${title}, página ${pageNumber}`)
          const ctx = canvas.getContext('2d', { alpha: false })
          await page.render({
            canvasContext: ctx,
            viewport,
            transform: dpr !== 1 ? [dpr, 0, 0, dpr, 0, 0] : undefined,
          }).promise
          if (cancelled || id !== drawId) return
          const pageWrap = document.createElement('div')
          pageWrap.className = 'overflow-hidden bg-white'
          if (pageNumber < doc.numPages) pageWrap.style.marginBottom = '10px'
          pageWrap.appendChild(canvas)
          host.appendChild(pageWrap)
        }
        if (id === drawId) setStatus('ready')
      } catch {
        if (!cancelled && id === drawId) setStatus('error')
      }
    }

    const kick = () => {
      const w = hostRef.current?.clientWidth || 0
      if (w >= 80) void draw(w)
    }
    kick()
    raf = window.requestAnimationFrame(kick)

    const observer = new ResizeObserver((entries) => {
      const next = Math.floor(entries[0]?.contentRect?.width || 0)
      if (Math.abs(next - lastWidth) < 12) return
      window.clearTimeout(resizeTimer)
      resizeTimer = window.setTimeout(() => {
        if (next >= 80) void draw(next)
      }, 200)
    })
    if (hostRef.current) observer.observe(hostRef.current)

    return () => {
      cancelled = true
      window.cancelAnimationFrame(raf)
      window.clearTimeout(resizeTimer)
      observer.disconnect()
      try {
        pdfDoc?.destroy?.()
      } catch {
        /* ignore */
      }
    }
  }, [src, title])

  if (status === 'error') {
    return (
      <div className="flex h-full min-h-0 flex-col items-center justify-center gap-3 px-5 text-center">
        <p className="max-w-sm text-sm leading-relaxed text-slate-600">
          No se pudo mostrar el PDF en esta vista. Abrilo en una pestaña nueva para verlo con el
          visor del teléfono.
        </p>
        {fallbackHref ? (
          <a
            href={fallbackHref}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-11 items-center justify-center rounded-xl bg-sky-700 px-4 text-sm font-semibold text-white hover:bg-sky-800"
          >
            Abrir PDF
          </a>
        ) : null}
      </div>
    )
  }

  return (
    <div className="relative h-full min-h-0 overflow-hidden">
      {status === 'loading' ? (
        <div className="absolute inset-0 z-10 flex items-center justify-center bg-slate-100/90">
          <p className="inline-flex items-center gap-2 text-sm font-medium text-slate-600">
            <Spinner />
            Cargando documento…
          </p>
        </div>
      ) : null}
      <div
        ref={hostRef}
        className="h-full overflow-x-hidden overflow-y-auto overscroll-contain bg-slate-200"
        style={{ WebkitOverflowScrolling: 'touch', touchAction: 'pan-y' }}
      />
    </div>
  )
}
