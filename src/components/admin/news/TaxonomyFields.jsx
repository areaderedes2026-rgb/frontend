import { useState } from 'react'
import { Plus, X } from 'lucide-react'
import { createCategory } from '../../../services/categoriesService.js'
import { fold } from '../../../utils/newsEditorState.js'

const MAX_TAGS = 12

export function CategorySelect({ value, onChange, categories }) {
  const groups = [
    ['Categorías principales', categories.filter((c) => c.kind === 'principal')],
    ['Otras', categories.filter((c) => c.kind !== 'principal')],
  ]
  return (
    <label className="na-label">
      Categoría
      <select id="ne-category" className="na-input" value={value} onChange={(event) => onChange(event.target.value)}>
        <option value="">Elegí una</option>
        {groups.map(([label, items]) =>
          items.length ? (
            <optgroup key={label} label={label}>
              {items.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </optgroup>
          ) : null,
        )}
      </select>
    </label>
  )
}

/** Etiquetas con búsqueda, alta en el momento y propuestas según lo que dice la nota. */
export function TagsInput({ tags, onChange, categories, categoryId, text, onCreated, notify }) {
  const [query, setQuery] = useState('')
  const [open, setOpen] = useState(false)
  const [busy, setBusy] = useState(false)
  const chosen = new Set([...tags.map((t) => String(t.id)), String(categoryId)])
  const available = categories.filter((c) => !chosen.has(String(c.id)))
  const q = fold(query)
  const matches = q ? available.filter((c) => fold(c.name).includes(q)).slice(0, 6) : []
  const exact = categories.find((c) => fold(c.name) === q)
  const folded = ` ${fold(text).replace(/[^\p{L}\p{N}]+/gu, ' ')} `
  const suggested = available.filter((c) => c.slug !== 'general' && folded.includes(` ${fold(c.name)} `)).slice(0, 5)
  const full = tags.length >= MAX_TAGS

  function add(category) {
    if (!full) onChange([...tags, { id: category.id, name: category.name, slug: category.slug }])
    setQuery('')
  }

  async function submit() {
    if (!q || busy) return
    if (exact) {
      if (chosen.has(String(exact.id))) setQuery('')
      else add(exact)
      return
    }
    setBusy(true)
    try {
      const { category } = await createCategory({ name: query.trim(), kind: 'tag' })
      onCreated(category)
      add(category)
    } catch (error) {
      notify('error', error.message)
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="na-label">
      <label htmlFor="ne-tags">Etiquetas</label>
      <div className="na-tagbox">
        {tags.map((tag) => (
          <span key={tag.id} className="na-chip">
            {tag.name}
            <button
              type="button"
              aria-label={`Quitar la etiqueta ${tag.name}`}
              onClick={() => onChange(tags.filter((t) => t.id !== tag.id))}
            >
              <X size={14} aria-hidden />
            </button>
          </span>
        ))}
        <input
          id="ne-tags"
          value={query}
          disabled={full}
          autoComplete="off"
          maxLength={60}
          placeholder={full ? 'Ya están las 12' : 'Escribí y apretá Enter'}
          onFocus={() => setOpen(true)}
          onBlur={() => setOpen(false)}
          onChange={(event) => {
            setQuery(event.target.value.replace(/^#/, ''))
            setOpen(true)
          }}
          onKeyDown={(event) => {
            if (event.key === 'Enter' || (event.key === ',' && q)) {
              event.preventDefault()
              submit()
            }
            if (event.key === 'Escape') setOpen(false)
            if (event.key === 'Backspace' && !query && tags.length) onChange(tags.slice(0, -1))
          }}
        />
      </div>
      {open && q && !full ? (
        <ul className="na-options" onMouseDown={(event) => event.preventDefault()}>
          {matches.map((c) => (
            <li key={c.id}>
              <button type="button" onClick={() => add(c)}>
                {c.name}
              </button>
            </li>
          ))}
          {!exact ? (
            <li>
              <button type="button" disabled={busy} onClick={submit}>
                <Plus size={16} aria-hidden /> Crear «{query.trim()}»
              </button>
            </li>
          ) : null}
        </ul>
      ) : null}
      {suggested.length && !full ? (
        <div className="na-suggest">
          <small>Aparecen en la nota:</small>
          {suggested.map((c) => (
            <button key={c.id} type="button" className="na-chip na-chip--add" onClick={() => add(c)}>
              <Plus size={14} aria-hidden /> {c.name}
            </button>
          ))}
        </div>
      ) : null}
    </div>
  )
}
