import { useEffect } from 'react'
import { getResponsiveMediaImage } from '../../utils/imageUrl.js'

export function Lightbox({ items, index, onClose, onPrev, onNext }) {
  const item = items[index]
  useEffect(() => {
    if (index == null) return undefined
    function onKey(e) {
      if (e.key === 'Escape') onClose()
      if (e.key === 'ArrowLeft') onPrev()
      if (e.key === 'ArrowRight') onNext()
    }
    document.addEventListener('keydown', onKey)
    const prev = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      document.removeEventListener('keydown', onKey)
      document.body.style.overflow = prev
    }
  }, [index, onClose, onNext, onPrev])

  if (index == null || !item) return null
  const media = getResponsiveMediaImage(item.url, {
    widths: [960, 1280, 1600],
    fallbackWidth: 1280,
    sizes: '100vw',
  })

  return (
    <div className="fixed inset-0 z-90 flex flex-col bg-black/92 p-4" role="dialog" aria-modal="true">
      <button type="button" onClick={onClose} className="ml-auto h-11 rounded-full px-4 text-sm font-semibold text-white" aria-label="Cerrar">
        Cerrar
      </button>
      <div className="flex min-h-0 flex-1 items-center justify-center gap-3">
        <button type="button" onClick={onPrev} className="hidden h-12 w-12 rounded-full bg-white/10 text-white sm:inline-flex sm:items-center sm:justify-center" aria-label="Anterior">
          ←
        </button>
        <img
          src={media.src}
          srcSet={media.srcSet}
          sizes={media.sizes}
          alt={item.caption || ''}
          className="max-h-[78vh] max-w-full object-contain"
        />
        <button type="button" onClick={onNext} className="hidden h-12 w-12 rounded-full bg-white/10 text-white sm:inline-flex sm:items-center sm:justify-center" aria-label="Siguiente">
          →
        </button>
      </div>
      {item.caption || item.credit ? (
        <p className="mt-3 text-center text-sm text-white/80">
          {item.caption}
          {item.credit ? <span className="text-white/55"> · {item.credit}</span> : null}
        </p>
      ) : null}
    </div>
  )
}
