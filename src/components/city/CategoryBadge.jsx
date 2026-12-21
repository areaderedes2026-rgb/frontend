import { categoryStyle } from '../../data/newsCategoryStyles.js'

export function CategoryBadge({ category, size = 'md', variant = 'auto', className = '' }) {
  const style = categoryStyle(category)
  const pad = size === 'sm' ? 'h-6 px-2 text-[10px]' : 'h-7 px-2.5 text-[11px]'
  const tone = variant === 'featured' ? 'bg-city-sun text-city-ink' : style.badge
  return (
    <span
      className={`inline-flex items-center rounded-full font-semibold uppercase tracking-wide ${pad} ${tone} ${className}`}
    >
      {style.label || category}
    </span>
  )
}
