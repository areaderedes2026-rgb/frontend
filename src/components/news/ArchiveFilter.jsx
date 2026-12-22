export function ArchiveFilter({ months, value, onChange }) {
  if (!months.length) return null
  return (
    <aside className="rounded-[24px] border border-city-border bg-white p-5">
      <h2 className="text-[11px] font-bold uppercase tracking-[0.18em] text-city-muted">Archivo</h2>
      <ul className="mt-3 space-y-1">
        {months.map((m) => (
          <li key={m.value}>
            <button
              type="button"
              onClick={() => onChange(value === m.value ? '' : m.value)}
              className={`w-full rounded-xl px-2 py-2 text-left text-sm font-medium ${
                value === m.value ? 'bg-[#EEF0EA] text-city-ink' : 'text-city-muted hover:bg-[#F7F8F4]'
              }`}
            >
              {m.label}
            </button>
          </li>
        ))}
      </ul>
    </aside>
  )
}
