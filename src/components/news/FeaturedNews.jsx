import { NewsOverlayCard } from './NewsCard.jsx'

export function FeaturedNews({ items = [] }) {
  const [main, ...rest] = items
  if (!main) return null
  return (
    <section aria-labelledby="nt-destacadas">
      <div className="nt-sec">
        <h2 id="nt-destacadas">Destacadas</h2>
      </div>
      <div className={`nt-top ${rest.length ? '' : 'nt-top--solo'}`}>
        <NewsOverlayCard news={main} size="big" />
        {rest.length ? (
          <div className="nt-sidecol">
            {rest.slice(0, 2).map((item) => (
              <NewsOverlayCard key={item.id} news={item} />
            ))}
          </div>
        ) : null}
      </div>
    </section>
  )
}
