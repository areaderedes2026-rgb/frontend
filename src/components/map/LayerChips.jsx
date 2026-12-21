export function LayerChips({ categories, active, onToggle }) {
  return (
    <div className="city-chip-fade city-chip-scroll flex gap-2 overflow-x-auto pb-1" role="group" aria-label="Capas del mapa">
      {categories.map((cat) => {
        const on = active.has(cat.slug)
        return (
          <button
            key={cat.slug}
            type="button"
            role="switch"
            aria-checked={on}
            onClick={() => onToggle(cat.slug)}
            className={`inline-flex h-10 min-h-11 shrink-0 items-center gap-2 rounded-full px-3.5 text-sm font-semibold transition active:scale-97 ${
              on ? 'bg-city-ink text-white' : 'bg-white text-city-ink ring-1 ring-city-border'
            }`}
          >
            <span aria-hidden className="h-2 w-2 rounded-full" style={{ background: on ? '#fff' : cat.color }} />
            {cat.name}
          </button>
        )
      })}
    </div>
  )
}
