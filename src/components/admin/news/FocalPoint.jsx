import { focalToObjectPosition, getResponsiveMediaImage } from '../../../utils/imageUrl.js'

const clamp = (n) => Math.min(1, Math.max(0, n))

function parse(value) {
  const [x, y] = String(value || '').split(',').map(Number)
  return Number.isFinite(x) && Number.isFinite(y) ? { x: clamp(x), y: clamp(y) } : { x: 0.5, y: 0.5 }
}

const format = ({ x, y }) => `${clamp(x).toFixed(2)},${clamp(y).toFixed(2)}`

/** Se toca lo importante de la foto y todos los recortes del sitio lo mantienen a la vista. */
export function FocalPoint({ imageUrl, value, onChange, disabled }) {
  const point = parse(value)
  const src = getResponsiveMediaImage(imageUrl, { widths: [960], fallbackWidth: 960 }).src
  const position = focalToObjectPosition(value) || 'center'

  function fromPointer(event) {
    const box = event.currentTarget.getBoundingClientRect()
    onChange(format({ x: (event.clientX - box.left) / box.width, y: (event.clientY - box.top) / box.height }))
  }

  return (
    <div className="na-focal">
      <div
        className="na-focal__photo"
        onPointerDown={(event) => {
          if (disabled || event.button !== 0) return
          event.currentTarget.setPointerCapture(event.pointerId)
          fromPointer(event)
        }}
        onPointerMove={(event) => {
          if (event.currentTarget.hasPointerCapture(event.pointerId)) fromPointer(event)
        }}
      >
        <img src={src} alt="Foto de portada" draggable={false} />
        <button
          type="button"
          className="na-focal__dot"
          style={{ left: `${point.x * 100}%`, top: `${point.y * 100}%` }}
          disabled={disabled}
          aria-label={`Centro de la foto: ${Math.round(point.x * 100)}% a lo ancho, ${Math.round(point.y * 100)}% a lo alto. Movelo con las flechas.`}
          onKeyDown={(event) => {
            const [dx, dy] =
              { ArrowLeft: [-0.05, 0], ArrowRight: [0.05, 0], ArrowUp: [0, -0.05], ArrowDown: [0, 0.05] }[event.key] || []
            if (dx === undefined) return
            event.preventDefault()
            onChange(format({ x: point.x + dx, y: point.y + dy }))
          }}
        />
      </div>
      <div className="na-focal__crops" aria-hidden="true">
        {[
          ['En la nota', '41 / 20'],
          ['En celular', '3 / 2'],
          ['Cuadrada', '1'],
        ].map(([label, ratio]) => (
          <figure key={label}>
            <img src={src} alt="" style={{ aspectRatio: ratio, objectPosition: position }} />
            <figcaption>{label}</figcaption>
          </figure>
        ))}
      </div>
    </div>
  )
}
