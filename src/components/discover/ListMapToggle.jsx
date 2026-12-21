export function ListMapToggle({ value, onChange }) {
  return (
    <div className="inline-flex rounded-full border border-city-border bg-white p-1" role="group" aria-label="Vista">
      {['lista', 'mapa'].map((v) => (
        <button
          key={v}
          type="button"
          onClick={() => onChange(v)}
          className={`min-h-11 min-w-[88px] rounded-full px-4 text-sm font-semibold capitalize ${
            value === v ? 'bg-city-ink text-white' : 'text-city-ink'
          }`}
          aria-pressed={value === v}
        >
          {v === 'lista' ? 'Lista' : 'Mapa'}
        </button>
      ))}
    </div>
  )
}
