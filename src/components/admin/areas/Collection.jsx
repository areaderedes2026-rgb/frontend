import { useState } from 'react'
import { ArrowLeft, Plus, Trash2 } from 'lucide-react'
import { getResponsiveMediaImage } from '../../../utils/imageUrl.js'
import { focusField } from '../../../utils/newsEditorState.js'
import { ConfirmDialog } from '../../ui/ConfirmDialog.jsx'
import { SortableList } from '../news/SortableList.jsx'

/**
 * Lista ↔ ficha dentro de la misma pantalla. No guarda: todo queda en el formulario del área.
 * `words`: { one, add, none, hint }. `onChange` recibe una función sobre la lista.
 */
export function Collection({ items, words, max, make, nameOf, metaOf, thumbOf, focusId, openId, onOpen, onChange, sortable = true, intro, children }) {
  const [target, setTarget] = useState(null)
  const open = items.find((item) => item.id === openId)

  function append() {
    const item = make()
    onChange((prev) => [...prev, item])
    onOpen(item.id)
    window.setTimeout(() => focusField(focusId))
  }

  const row = (item) => (
    <div className="na-row na-row--tour">
      {thumbOf(item)}
      <div className="na-grow">
        <p className="na-row__title">
          <button type="button" className="na-clamp" onClick={() => onOpen(item.id)}>
            {nameOf(item) || 'Sin nombre'}
          </button>
        </p>
        <p className="na-row__meta">
          <span className="na-clamp">{metaOf(item)}</span>
        </p>
      </div>
      <div className="na-row-actions">
        <button type="button" className="na-icon" aria-label={`Eliminar: ${nameOf(item) || 'sin nombre'}`} title="Eliminar" onClick={() => setTarget(item)}>
          <Trash2 size={18} aria-hidden />
        </button>
      </div>
    </div>
  )

  const addButton =
    items.length < max ? (
      <button type="button" className="na-btn na-btn--ink" onClick={append}>
        <Plus size={17} aria-hidden /> {words.add}
      </button>
    ) : (
      <p className="na-hint">Entran hasta {max}.</p>
    )

  return (
    <div className="na-one na-stack">
      <ConfirmDialog
        open={Boolean(target)}
        onClose={() => setTarget(null)}
        title={`¿Eliminar ${words.one}?`}
        description={`Se quita «${(target && nameOf(target)) || 'sin nombre'}». El cambio se aplica en el sitio cuando guardes el área.`}
        confirmLabel="Eliminar"
        onConfirm={() => {
          onChange((prev) => prev.filter((item) => item.id !== target.id))
          if (target.id === openId) onOpen('')
          setTarget(null)
        }}
      />
      {open ? (
        <>
          <div className="na-part__head">
            <button type="button" className="na-btn" onClick={() => onOpen('')}>
              <ArrowLeft size={17} aria-hidden /> Volver a la lista
            </button>
            <span className="na-grow" />
            <button type="button" className="na-btn na-btn--quiet" onClick={() => setTarget(open)}>
              <Trash2 size={16} aria-hidden /> Eliminar
            </button>
          </div>
          {children(open, (next) => onChange((prev) => prev.map((item) => (item.id === open.id ? { ...item, ...(typeof next === 'function' ? next(item) : next) } : item))))}
        </>
      ) : items.length ? (
        <>
          <div className="na-part__head">
            <p className="na-count na-grow" role="status">
              {items.length} en total. {sortable ? 'Arrastralos para ordenarlos como querés que se vean.' : ''}
            </p>
            {addButton}
          </div>
          {sortable ? (
            <SortableList items={items} getKey={(item) => item.id} getName={(item) => nameOf(item) || 'sin nombre'} onChange={(next) => onChange(() => next)}>
              {row}
            </SortableList>
          ) : (
            <ul className="na-card na-rows">
              {items.map((item) => (
                <li key={item.id}>{row(item)}</li>
              ))}
            </ul>
          )}
          {intro}
        </>
      ) : (
        <div className="na-card na-empty">
          <h2>{words.none}</h2>
          <p>{words.hint}</p>
          {addButton}
        </div>
      )}
    </div>
  )
}

export function PhotoThumb({ url, children }) {
  return url ? <img className="na-thumb" src={getResponsiveMediaImage(url, { widths: [240], fallbackWidth: 240 }).src} alt="" loading="lazy" draggable={false} /> : children
}
