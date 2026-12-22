import { NewsCoverMedia } from './NewsCoverMedia.jsx'
import { NewsIcon } from './NewsIcon.jsx'

const MAX_TILES = 5

export function Gallery({ items = [], onOpen }) {
  if (!items.length) return null
  const total = items.length
  const tiles = items.slice(0, MAX_TILES)
  // La última miniatura visible muestra cuántas fotos faltan, contándose a sí misma.
  const hiddenDesktop = total > MAX_TILES ? total - (MAX_TILES - 1) : 0
  const hiddenMobile = total > MAX_TILES - 1 ? total - (MAX_TILES - 2) : 0

  return (
    <section className="nt-gal" aria-labelledby="nt-galeria">
      <div className="nt-gal__h">
        <h2 id="nt-galeria">
          <NewsIcon name="photo" /> Galería
        </h2>
        {total > 1 ? (
          <button type="button" onClick={() => onOpen(0)}>
            Ver las {total} fotos <NewsIcon name="arrow" size={14} />
          </button>
        ) : null}
      </div>
      <div className={`nt-gg nt-gg--${tiles.length}`}>
        {tiles.map((item, i) => (
          <button
            key={`${item.url}-${i}`}
            type="button"
            onClick={() => onOpen(i)}
            aria-label={`Ampliar foto ${i + 1} de ${total}${item.caption ? `: ${item.caption}` : ''}`}
          >
            <NewsCoverMedia
              imageUrl={item.url}
              className="nt-fill"
              imgClassName="nt-zoom"
              sizes={i === 0 ? '(min-width: 768px) 350px, 100vw' : '(min-width: 768px) 175px, 33vw'}
              iconScale="sm"
            />
            {i === MAX_TILES - 1 && hiddenDesktop ? (
              <span className="nt-gg__more nt-only-d">+{hiddenDesktop} fotos</span>
            ) : null}
            {i === MAX_TILES - 2 && hiddenMobile ? (
              <span className="nt-gg__more nt-only-m">+{hiddenMobile} fotos</span>
            ) : null}
          </button>
        ))}
      </div>
    </section>
  )
}
