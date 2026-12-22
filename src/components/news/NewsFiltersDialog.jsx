import { useEffect, useRef } from 'react'
import { ArchiveChips } from './ArchiveFilter.jsx'
import { NEWS_ORDERS } from '../../data/newsOrders.js'
import { NewsIcon } from './NewsIcon.jsx'

function TopicGroup({ title, topics, value, onSelect }) {
  if (!topics.length) return null
  return (
    <section>
      <h3>{title}</h3>
      <div className="nt-dlg__chips">
        {topics.map((topic) => (
          <button
            key={topic.slug}
            type="button"
            className="nt-chip"
            aria-pressed={value === topic.slug}
            onClick={() => onSelect(value === topic.slug ? '' : topic.slug)}
          >
            {topic.name} <small>{topic.total}</small>
          </button>
        ))}
      </div>
    </section>
  )
}

/** Todos los filtros: hoja inferior en celular, ventana centrada en escritorio. */
export function NewsFiltersDialog({ open, onClose, categories, archive, filters, onChange }) {
  const ref = useRef(null)

  useEffect(() => {
    const dialog = ref.current
    if (!open || !dialog) return undefined
    dialog.showModal()
    const previous = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      document.body.style.overflow = previous
      dialog.close()
    }
  }, [open])

  function apply(patch) {
    onChange(patch)
    onClose()
  }

  return (
    <dialog
      ref={ref}
      className="nt-dlg"
      aria-labelledby="nt-dlg-title"
      // El menú del sitio también escucha Escape y se llevaría el foco.
      onKeyDown={(event) => {
        if (event.key === 'Escape') event.stopPropagation()
      }}
      onCancel={(event) => {
        event.preventDefault()
        onClose()
      }}
      onClick={(event) => {
        if (event.target === ref.current) onClose()
      }}
    >
      {open ? (
        <div className="nt-dlg__in">
          <div className="nt-dlg__head">
            <h2 id="nt-dlg-title">Filtros y temas</h2>
            <button type="button" className="nt-dlg__close" aria-label="Cerrar" onClick={onClose}>
              <NewsIcon name="close" size={18} />
            </button>
          </div>
          <div className="nt-dlg__body">
            <TopicGroup
              title="Categorías"
              topics={categories.filter((c) => c.principal)}
              value={filters.cat}
              onSelect={(cat) => apply({ cat })}
            />
            <TopicGroup
              title="Temas"
              topics={categories.filter((c) => !c.principal)}
              value={filters.cat}
              onSelect={(cat) => apply({ cat })}
            />
            <section className="nt-only-m">
              <h3>Orden</h3>
              <div className="nt-dlg__chips">
                {NEWS_ORDERS.map((o) => (
                  <button
                    key={o.value}
                    type="button"
                    className="nt-chip"
                    aria-pressed={filters.orden === o.value}
                    onClick={() => apply({ orden: o.value })}
                  >
                    {o.label}
                  </button>
                ))}
              </div>
            </section>
            <section className="nt-only-m">
              <h3>Archivo</h3>
              <ArchiveChips archive={archive} value={filters.mes} onChange={(mes) => apply({ mes })} />
            </section>
          </div>
        </div>
      ) : null}
    </dialog>
  )
}
