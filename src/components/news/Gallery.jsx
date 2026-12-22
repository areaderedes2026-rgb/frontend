import { NewsCoverMedia } from './NewsCoverMedia.jsx'

export function Gallery({ items = [], onOpen }) {
  if (!items.length) return null
  return (
    <section className="mt-12">
      <h2 className="sr-only">Galería</h2>
      <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
        {items.map((item, i) => (
          <button
            key={`${item.url}-${i}`}
            type="button"
            onClick={() => onOpen(i)}
            className={`overflow-hidden rounded-[20px] ${i === 0 ? 'col-span-2 row-span-2 min-h-[220px] md:min-h-[320px]' : 'min-h-[140px]'}`}
          >
            <NewsCoverMedia
              imageUrl={item.url}
              alt={item.caption || ''}
              className="h-full min-h-[140px] w-full"
              sizes={i === 0 ? '(min-width: 768px) 50vw, 100vw' : '25vw'}
              loading="lazy"
            />
          </button>
        ))}
      </div>
    </section>
  )
}
