export function NewsFilters({ categories = [], value, onChange, className = '', wrap = false }) {
  return (
    <div
      className={`${
        wrap
          ? 'flex flex-wrap gap-2'
          : 'city-chip-scroll flex gap-2 overflow-x-auto scroll-smooth snap-x snap-mandatory'
      } ${className}`}
      role="group"
      aria-label="Filtrar noticias por tema"
    >
      <button
        type="button"
        aria-pressed={value === 'all'}
        onClick={() => onChange('all')}
        className={`inline-flex h-9 shrink-0 snap-start items-center rounded-full border px-3.5 text-sm font-semibold transition ${
          value === 'all'
            ? 'border-city-ink bg-city-ink text-white'
            : 'border-city-border bg-white text-city-ink hover:border-city-ink/30'
        }`}
      >
        Todo
      </button>
      {categories.map((name) => (
        <button
          key={name}
          type="button"
          aria-pressed={value === name}
          onClick={() => onChange(name)}
          className={`inline-flex h-9 shrink-0 snap-start items-center rounded-full border px-3.5 text-sm font-semibold transition ${
            value === name
              ? 'border-city-ink bg-city-ink text-white'
              : 'border-city-border bg-white text-city-ink hover:border-city-ink/30'
          }`}
        >
          {name}
        </button>
      ))}
    </div>
  )
}
