import { useEffect, useRef, useState } from 'react'
import { useModalDialog } from '../../hooks/useModalDialog.js'
import { resolveMediaUrl, withCloudinaryTransform } from '../../utils/imageUrl.js'
import { NewsIcon } from './NewsIcon.jsx'

const ZOOM = 2.5
const SWIPE_PX = 50

function photoSources(url) {
  const src = resolveMediaUrl(url)
  const at = (w) => withCloudinaryTransform(src, `f_auto,q_auto:good,c_limit,w_${w}`)
  if (at(1600) === src) return { src }
  return { src: at(1600), srcSet: [800, 1200, 1600, 2400].map((w) => `${at(w)} ${w}w`).join(', ') }
}

/** Una foto: arrastrar para pasar o cerrar; ampliada, arrastrar para recorrerla. */
function Photo({ item, zoomed, onZoom, onSwipe }) {
  const [offset, setOffset] = useState({ x: 0, y: 0 })
  const [loaded, setLoaded] = useState(false)
  const [failed, setFailed] = useState(false)
  const pointers = useRef(new Map())
  const drag = useRef(null)
  const media = photoSources(item.url)

  function pinchDistance() {
    const [a, b] = [...pointers.current.values()]
    return Math.hypot(a.x - b.x, a.y - b.y)
  }

  function onPointerDown(event) {
    event.currentTarget.setPointerCapture(event.pointerId)
    pointers.current.set(event.pointerId, { x: event.clientX, y: event.clientY })
    if (pointers.current.size === 2) drag.current = { pinch: pinchDistance() }
    else drag.current = { x: event.clientX, y: event.clientY, from: offset, moved: false }
  }

  function onPointerMove(event) {
    const start = drag.current
    if (!start || !pointers.current.has(event.pointerId)) return
    pointers.current.set(event.pointerId, { x: event.clientX, y: event.clientY })
    if (start.pinch) {
      if (pointers.current.size < 2) return
      const ratio = pinchDistance() / start.pinch
      if (ratio > 1.25 && !zoomed) onZoom(true)
      if (ratio < 0.8 && zoomed) {
        setOffset({ x: 0, y: 0 })
        onZoom(false)
      }
      return
    }
    const dx = event.clientX - start.x
    const dy = event.clientY - start.y
    if (Math.abs(dx) + Math.abs(dy) > 6) start.moved = true
    if (zoomed) {
      const box = event.currentTarget.getBoundingClientRect()
      const limit = (value, size) => Math.max(-size, Math.min(size, value))
      setOffset({
        x: limit(start.from.x + dx, (box.width * (ZOOM - 1)) / 2),
        y: limit(start.from.y + dy, (box.height * (ZOOM - 1)) / 2),
      })
    } else {
      setOffset({ x: dx, y: Math.max(0, dy) })
    }
  }

  function onPointerUp(event) {
    const start = drag.current
    pointers.current.delete(event.pointerId)
    if (!start || start.pinch) {
      if (!pointers.current.size) drag.current = null
      return
    }
    drag.current = null
    if (zoomed) return
    const dx = event.clientX - start.x
    const dy = event.clientY - start.y
    setOffset({ x: 0, y: 0 })
    if (event.type === 'pointercancel') return
    if (Math.abs(dx) > SWIPE_PX && Math.abs(dx) > Math.abs(dy)) onSwipe(dx < 0 ? 'next' : 'previous')
    else if (dy > SWIPE_PX * 2 && dy > Math.abs(dx)) onSwipe('close')
  }

  const moving = offset.x !== 0 || offset.y !== 0
  return (
    <div
      className={`nt-lb__stage ${zoomed ? 'is-zoomed' : ''}`}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={onPointerUp}
      onPointerCancel={onPointerUp}
      onDoubleClick={() => {
        setOffset({ x: 0, y: 0 })
        onZoom(!zoomed)
      }}
    >
      {!loaded && !failed ? <span className="nt-lb__wait" aria-hidden="true" /> : null}
      {failed ? (
        <p>No pudimos cargar esta foto.</p>
      ) : (
        <img
          {...media}
          sizes={zoomed ? '250vw' : '100vw'}
          alt={item.caption || ''}
          draggable="false"
          onLoad={() => setLoaded(true)}
          onError={() => setFailed(true)}
          style={{
            transform: `translate(${offset.x}px, ${offset.y}px) scale(${zoomed ? ZOOM : 1})`,
            transition: moving ? 'none' : undefined,
          }}
        />
      )}
    </div>
  )
}

/** Visor de fotos. `<dialog>` modal: el navegador atrapa el foco y lo devuelve al cerrar. */
export function Lightbox({ items, index, onChange, onClose }) {
  const ref = useRef(null)
  const [zoomedIndex, setZoomedIndex] = useState(null)
  const total = items.length
  const item = items[index]
  const zoomed = zoomedIndex === index

  // Deja lista la foto siguiente.
  useEffect(() => {
    if (total < 2) return
    const media = photoSources(items[(index + 1) % total].url)
    const image = new Image()
    image.sizes = '100vw'
    if (media.srcSet) image.srcset = media.srcSet
    image.src = media.src
  }, [index, items, total])

  function go(step) {
    setZoomedIndex(null)
    onChange((index + step + total) % total)
  }

  useModalDialog(ref, true, (event) => {
    if (total < 2) return
    if (event.key === 'ArrowLeft') go(-1)
    if (event.key === 'ArrowRight') go(1)
  })

  return (
    <dialog
      ref={ref}
      className="nt-lb"
      aria-label="Fotos de la nota"
      onCancel={(event) => {
        event.preventDefault()
        onClose()
      }}
    >
      <div className="nt-lb__bar">
        <p role="status">
          <span className="sr-only">Foto </span>
          {index + 1} / {total}
        </p>
        <button
          type="button"
          aria-label={zoomed ? 'Achicar foto' : 'Ampliar foto'}
          onClick={() => setZoomedIndex(zoomed ? null : index)}
        >
          <NewsIcon name={zoomed ? 'zoomOut' : 'zoomIn'} />
        </button>
        <button type="button" aria-label="Cerrar" onClick={onClose}>
          <NewsIcon name="close" />
        </button>
      </div>
      <Photo
        key={`${index}-${zoomed}`}
        item={item}
        zoomed={zoomed}
        onZoom={(value) => setZoomedIndex(value ? index : null)}
        onSwipe={(action) => {
          if (action === 'close') onClose()
          else if (total > 1) go(action === 'next' ? 1 : -1)
        }}
      />
      {total > 1 ? (
        <>
          <button type="button" className="nt-lb__nav nt-lb__nav--prev" aria-label="Foto anterior" onClick={() => go(-1)}>
            <NewsIcon name="left" />
          </button>
          <button type="button" className="nt-lb__nav nt-lb__nav--next" aria-label="Foto siguiente" onClick={() => go(1)}>
            <NewsIcon name="arrow" />
          </button>
        </>
      ) : null}
      <p className="nt-lb__cap">
        {[item.caption, item.credit ? `Foto: ${item.credit}` : ''].filter(Boolean).join(' · ')}
      </p>
    </dialog>
  )
}
