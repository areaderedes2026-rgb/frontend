export function PlacesBottomSheet({ places = [], onSelect, title = 'Lugares' }) {
  return (
    <div className="rounded-t-3xl bg-white p-4 shadow-city-card">
      <div className="mx-auto mb-3 h-1.5 w-12 rounded-full bg-[#E3E5DD]" />
      <p className="mb-2 text-sm font-bold text-city-ink">
        {title} · {places.length}
      </p>
      <ul className="max-h-[46svh] overflow-y-auto">
        {places.map((p) => (
          <li key={p.slug || p.id}>
            <button
              type="button"
              className="flex min-h-11 w-full items-center text-left text-sm font-semibold text-city-ink"
              onClick={() => onSelect?.(p)}
            >
              {p.name}
            </button>
          </li>
        ))}
      </ul>
    </div>
  )
}
