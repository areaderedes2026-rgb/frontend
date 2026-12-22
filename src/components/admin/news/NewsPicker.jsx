import { useState } from 'react'
import { X } from 'lucide-react'
import { formatNewsDate } from '../../../utils/formatDate.js'
import { fold } from '../../../utils/newsEditorState.js'
import { SortableList } from './SortableList.jsx'

/** Elegir notas a mano y ordenarlas. */
export function NewsPicker({ ids, onChange, news, max, label }) {
  const [query, setQuery] = useState('')
  const byId = new Map(news.map((item) => [item.id, item]))
  const chosen = ids.filter((id) => byId.has(id))
  const words = fold(query).split(/\s+/).filter(Boolean)
  const hits = news
    .filter((n) => n.status !== 'draft' && !chosen.includes(n.id))
    .filter((n) => words.every((word) => fold(`${n.title} ${n.category}`).includes(word)))
    .slice(0, 6)

  return (
    <div className="na-picker">
      {chosen.length ? (
        <SortableList items={chosen} getKey={(id) => id} getName={(id) => byId.get(id).title} onChange={onChange}>
          {(id) => (
            <>
              <span className="na-grow na-clamp">{byId.get(id).title}</span>
              <button
                type="button"
                className="na-icon"
                aria-label={`Quitar ${byId.get(id).title}`}
                onClick={() => onChange(chosen.filter((other) => other !== id))}
              >
                <X size={18} aria-hidden />
              </button>
            </>
          )}
        </SortableList>
      ) : null}
      {chosen.length < max ? (
        <>
          <input
            type="search"
            className="na-input"
            aria-label={label}
            placeholder="Buscar por título o categoría"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === 'Enter') event.preventDefault()
            }}
          />
          <ul className="na-options na-options--flow">
            {hits.map((n) => (
              <li key={n.id}>
                <button type="button" onClick={() => onChange([...chosen, n.id])}>
                  <span className="na-clamp">{n.title}</span>
                  <small>{formatNewsDate(n.publishedAt)}</small>
                </button>
              </li>
            ))}
            {!hits.length ? <li className="na-hint">No hay notas con ese texto.</li> : null}
          </ul>
        </>
      ) : (
        <p className="na-hint">Ya elegiste {max}. Quitá una para cambiarla.</p>
      )}
    </div>
  )
}
