import { NewsCard } from './NewsCard.jsx'

export function FeaturedNews({ items = [] }) {
  const [main, ...rest] = items.slice(0, 3)
  if (!main) return null
  return (
    <section aria-label="Notas destacadas" className="grid gap-4 lg:grid-cols-3">
      <NewsCard news={main} variant="featured" priority className="lg:col-span-2" />
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-1">
        {rest.map((item) => (
          <NewsCard key={item.id} news={item} variant="medium" />
        ))}
      </div>
    </section>
  )
}
