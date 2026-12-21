import { CategoryIcon } from './CategoryIcon.jsx'

export function CategoryPicker({
  categories = [],
  value,
  onChange,
  featured = false,
  className = '',
}) {
  return (
    <ul className={`grid grid-cols-2 gap-2.5 ${className}`}>
      {categories.map((cat, i) => {
        const selected = value === cat.slug
        return (
          <li key={cat.slug} style={{ animationDelay: `${i * 60}ms` }} className="civic-cat-in">
            <button
              type="button"
              onClick={() => onChange?.(cat.slug)}
              aria-pressed={selected}
              className={`civic-cat group flex min-h-11 w-full items-center gap-3 rounded-2xl bg-white px-3 py-3 text-left transition ${
                featured ? 'shadow-sm' : 'border border-city-border'
              } ${selected ? 'ring-2 ring-city-blue' : ''}`}
            >
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-[12px] bg-[#FDF2DC] text-[#9A7426] transition group-hover:scale-105">
                <CategoryIcon name={cat.icon} className="civic-cat-icon h-5 w-5" />
              </span>
              <span className="text-[14px] font-semibold text-city-ink">{cat.name}</span>
            </button>
          </li>
        )
      })}
    </ul>
  )
}
