export function NewsFilterBar({
  categories,
  category,
  onCategory,
  month,
  months,
  onMonth,
  order,
  onOrder,
}) {
  return (
    <div className="sticky top-[4.25rem] z-30 -mx-4 overflow-x-auto bg-[#F4F6F0]/95 px-4 py-3 backdrop-blur-md sm:-mx-6 sm:px-6 lg:top-[4.75rem]">
      <div className="flex min-w-max items-center gap-2">
        {['Todas', ...categories].map((name) => {
          const active = name === 'Todas' ? !category : category === name
          return (
            <button
              key={name}
              type="button"
              onClick={() => onCategory(name === 'Todas' ? '' : name)}
              className={`h-10 shrink-0 rounded-full px-4 text-sm font-semibold transition ${
                active
                  ? 'bg-city-ink text-white'
                  : 'bg-white text-city-ink ring-1 ring-city-border hover:ring-city-ink/30'
              }`}
            >
              {name}
            </button>
          )
        })}
        <select
          value={month}
          onChange={(e) => onMonth(e.target.value)}
          className="ml-2 h-10 rounded-full border-0 bg-white px-3 text-sm font-semibold text-city-ink ring-1 ring-city-border"
          aria-label="Filtrar por mes"
        >
          <option value="">Todos los meses</option>
          {months.map((m) => (
            <option key={m.value} value={m.value}>
              {m.label}
            </option>
          ))}
        </select>
        <select
          value={order}
          onChange={(e) => onOrder(e.target.value)}
          className="h-10 rounded-full border-0 bg-white px-3 text-sm font-semibold text-city-ink ring-1 ring-city-border"
          aria-label="Ordenar"
        >
          <option value="recent">Más recientes</option>
          <option value="read">Más leídas</option>
        </select>
      </div>
    </div>
  )
}
