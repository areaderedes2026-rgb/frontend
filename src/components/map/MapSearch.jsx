import { useMemo, useState } from 'react'

function fold(v) {
  return String(v || '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
}

export function MapSearch({
  places,
  onSelect,
  placeholder = 'Buscar un lugar, calle o servicio...',
  compact = false,
}) {
  const [q, setQ] = useState('')
  const hits = useMemo(() => {
    const key = fold(q.trim())
    if (key.length < 2) return []
    return places
      .filter((p) => fold(`${p.name} ${p.address} ${p.categorySlug}`).includes(key))
      .slice(0, 6)
  }, [places, q])

  return (
    <div className="relative min-w-0 flex-1">
      <input
        value={q}
        onChange={(e) => setQ(e.target.value)}
        placeholder={placeholder}
        autoComplete="off"
        className={`h-[50px] w-full rounded-[16px] border-0 bg-white px-4 text-city-ink shadow-city-card outline-none placeholder:text-city-muted ${
          compact ? 'text-[16px]' : 'text-sm'
        }`}
      />
      {hits.length ? (
        <ul className="absolute left-0 right-0 z-20 mt-2 overflow-hidden rounded-2xl bg-white py-1 shadow-city-card">
          {hits.map((p) => (
            <li key={p.slug || p.id}>
              <button
                type="button"
                className="flex min-h-11 w-full px-3 text-left text-sm font-semibold text-city-ink hover:bg-[#F6F6F3]"
                onClick={() => {
                  onSelect(p)
                  setQ('')
                }}
              >
                {p.name}
              </button>
            </li>
          ))}
        </ul>
      ) : null}
    </div>
  )
}
