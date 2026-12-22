import { NewsCard } from './NewsCard.jsx'

export function RelatedNews({ items = [] }) {
  if (!items.length) return null
  return (
    <section className="mt-12">
      <h2 className="font-display text-2xl font-extrabold text-city-ink">También te puede interesar</h2>
      <div className="nt-grid mt-5">
        {items.slice(0, 3).map((item) => (
          <NewsCard key={item.id} news={item} />
        ))}
      </div>
    </section>
  )
}
