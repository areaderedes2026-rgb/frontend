import { foldCategory } from '../../data/newsCategoryStyles.js'

const TONES = {
  obras: 'obras',
  'obras publicas': 'obras',
  social: 'social',
  salud: 'salud',
  educacion: 'edu',
  cultura: 'cultura',
  deportes: 'dep',
}

/** Insignia de categoría con los colores del rediseño (texto con contraste AA). */
export function NewsLabel({ category, solid = false }) {
  if (!category) return null
  const tone = solid ? 'solid' : TONES[foldCategory(category)] || 'inst'
  return <span className={`nt-lbl nt-lbl--${tone}`}>{category}</span>
}
