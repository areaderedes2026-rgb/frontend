import { GripVertical } from 'lucide-react'
import { Reorder, useDragControls } from 'motion/react'

function SortableItem({ id, name, index, onMove, onDrop, children }) {
  const controls = useDragControls()
  return (
    <Reorder.Item value={id} dragListener={false} dragControls={controls} onDragEnd={onDrop} className="na-sort__item">
      <button
        type="button"
        className="na-grip"
        aria-label={`Mover ${name}. Posición ${index + 1}. Usá las flechas arriba y abajo.`}
        onPointerDown={(event) => controls.start(event)}
        onKeyDown={(event) => {
          const step = { ArrowUp: -1, ArrowDown: 1 }[event.key]
          if (!step) return
          event.preventDefault()
          onMove(step)
        }}
      >
        <GripVertical size={18} aria-hidden />
      </button>
      {children}
    </Reorder.Item>
  )
}

/**
 * Lista que se ordena arrastrando (mouse o dedo) o con las flechas del teclado.
 * `onChange` se llama mientras se mueve; `onCommit`, al soltar.
 */
export function SortableList({ items, getKey, getName, onChange, onCommit, children, className = '' }) {
  const keys = items.map(getKey)
  const apply = (nextKeys) => nextKeys.map((key) => items[keys.indexOf(key)])

  function move(index, step) {
    const target = index + step
    if (target < 0 || target >= items.length) return
    const next = [...items]
    ;[next[index], next[target]] = [next[target], next[index]]
    onChange(next)
    onCommit?.(next)
  }

  return (
    <Reorder.Group axis="y" values={keys} onReorder={(next) => onChange(apply(next))} className={`na-sort ${className}`}>
      {items.map((item, i) => (
        <SortableItem
          key={keys[i]}
          id={keys[i]}
          index={i}
          name={getName(item)}
          onMove={(step) => move(i, step)}
          onDrop={() => onCommit?.(items)}
        >
          {children(item, i)}
        </SortableItem>
      ))}
    </Reorder.Group>
  )
}
