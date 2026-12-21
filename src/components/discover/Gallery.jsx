import { useEffect, useState } from 'react'
import { resolveMediaUrl } from '../../utils/imageUrl.js'

export function Gallery({ images = [], alt = '' }) {
  const list = images.map(resolveMediaUrl).filter(Boolean)
  const [open, setOpen] = useState(-1)

  useEffect(() => {
    if (open < 0) return undefined
    function onKey(e) {
      if (e.key === 'Escape') setOpen(-1)
      if (e.key === 'ArrowRight') setOpen((i) => (i + 1) % list.length)
      if (e.key === 'ArrowLeft') setOpen((i) => (i - 1 + list.length) % list.length)
    }
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [open, list.length])

  if (!list.length) return null

  return (
    <div>
      <ul className="flex snap-x gap-3 overflow-x-auto pb-2 min-[768px]:grid min-[768px]:grid-cols-3 min-[768px]:overflow-visible">
        {list.map((src, i) => (
          <li key={src} className="min-w-[78%] snap-center min-[768px]:min-w-0">
            <button type="button" className="block w-full overflow-hidden rounded-2xl" onClick={() => setOpen(i)}>
              <img src={src} alt={alt ? `${alt} ${i + 1}` : ''} className="aspect-video w-full object-cover" />
            </button>
          </li>
        ))}
      </ul>
      {open >= 0 ? (
        <div className="fixed inset-0 z-[140] flex items-center justify-center bg-black/85 p-4" role="dialog" aria-modal="true" aria-label="Galería">
          <button type="button" className="absolute right-4 top-4 flex h-11 w-11 items-center justify-center rounded-full bg-white/15 text-white" onClick={() => setOpen(-1)} aria-label="Cerrar">
            ×
          </button>
          <button type="button" className="absolute left-3 flex h-11 w-11 items-center justify-center rounded-full bg-white/15 text-white" onClick={() => setOpen((i) => (i - 1 + list.length) % list.length)} aria-label="Anterior">
            ‹
          </button>
          <img src={list[open]} alt="" className="max-h-[85dvh] max-w-full rounded-2xl object-contain" />
          <button type="button" className="absolute right-3 flex h-11 w-11 items-center justify-center rounded-full bg-white/15 text-white" onClick={() => setOpen((i) => (i + 1) % list.length)} aria-label="Siguiente">
            ›
          </button>
        </div>
      ) : null}
    </div>
  )
}
