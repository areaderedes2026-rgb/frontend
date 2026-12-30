import { Plus, Trash2 } from 'lucide-react'
import { focusField } from '../../../utils/newsEditorState.js'
import { SortableList } from '../news/SortableList.jsx'

/**
 * Fichas chicas dentro de un formulario: se agregan, se ordenan y se quitan.
 * `onChange` recibe una función sobre la lista; `focusId` dice qué campo enfocar en una nueva.
 */
export function Sublist({ items, max, make, add, noun, nameOf, focusId, onChange, children }) {
  function append() {
    const item = make()
    onChange((prev) => [...prev, item])
    window.setTimeout(() => focusField(focusId(item)))
  }
  return (
    <>
      {items.length ? (
        <SortableList items={items} getKey={(item) => item.id} getName={(item) => nameOf(item) || noun} onChange={(next) => onChange(() => next)}>
          {(item) => (
            <>
              <div className="na-route">
                {children(item, (next) => onChange((prev) => prev.map((other) => (other.id === item.id ? { ...other, ...next } : other))))}
              </div>
              <button type="button" className="na-icon" aria-label={`Quitar ${nameOf(item) || noun}`} title="Quitar" onClick={() => onChange((prev) => prev.filter((other) => other.id !== item.id))}>
                <Trash2 size={18} aria-hidden />
              </button>
            </>
          )}
        </SortableList>
      ) : null}
      {items.length < max ? (
        <button type="button" className="na-btn" onClick={append}>
          <Plus size={17} aria-hidden /> {add}
        </button>
      ) : (
        <p className="na-hint">Ya están los {max} que entran.</p>
      )}
    </>
  )
}
