import { NewsCard } from './NewsCard.jsx'

export function RelatedNews({ items = [] }) {
  if (!items.length) return null
  return (
    <section className="mt-12">
      <h2 className="font-display text-2xl font-extrabold text-city-ink">Relacionadas</h2>
      <div className="mt-5 grid gap-4 sm:grid-cols-3">
        {items.slice(0, 3).map((item) => (
          <NewsCard key={item.id} news={item} variant="grid" />
        ))}
      </div>
    </section>
  )
}
