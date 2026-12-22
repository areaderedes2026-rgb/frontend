import { NewsCard } from './NewsCard.jsx'

export function RelatedNews({ items = [] }) {
  if (!items.length) return null
  return (
    <section className="nt-rel" aria-labelledby="nt-relacionadas">
      <h2 id="nt-relacionadas">También te puede interesar</h2>
      <div className="nt-rel__g">
        {items.map((item) => (
          <NewsCard key={item.id} news={item} />
        ))}
      </div>
    </section>
  )
}
