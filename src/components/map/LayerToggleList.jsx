export function LayerToggleList({ categories, counts, active, onToggle }) {
  return (
    <ul className="space-y-2">
      {categories.map((cat) => {
        const on = active.has(cat.slug)
        const n = counts[cat.slug] || 0
        return (
          <li key={cat.slug}>
            <div
              className={`flex min-h-11 items-center gap-3 rounded-2xl border px-3 py-2 ${
                on ? 'border-city-ink' : 'border-transparent bg-[#F6F6F3]'
              }`}
            >
              <span
                className="flex h-9 w-9 items-center justify-center rounded-xl text-sm"
                style={{ background: cat.soft || `${cat.color}22`, color: cat.color }}
                aria-hidden
              >
                ●
              </span>
              <span className="min-w-0 flex-1 text-sm font-semibold text-city-ink">
                {cat.name} <span className="font-medium text-city-muted">{n}</span>
              </span>
              <button
                type="button"
                role="switch"
                aria-checked={on}
                aria-label={`${on ? 'Ocultar' : 'Mostrar'} capa ${cat.name}`}
                className={`relative h-7 w-12 rounded-full transition active:scale-97 ${on ? 'bg-city-ink' : 'bg-[#D5D8D0]'}`}
                onClick={() => onToggle(cat.slug)}
              >
                <span className={`absolute top-0.5 h-6 w-6 rounded-full bg-white transition ${on ? 'left-5' : 'left-0.5'}`} />
              </button>
            </div>
          </li>
        )
      })}
    </ul>
  )
}
