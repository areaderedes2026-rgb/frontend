import { useEffect, useRef, useState } from 'react'
import { useNeighborhood } from '../../context/NeighborhoodContext.jsx'
import { foldText, formatNear } from '../../data/neighborhoodsContent.js'
import { IconLocate } from '../city/cityIcons.jsx'
import { EventDialog } from '../events/EventDialog.jsx'
import { NewsIcon } from '../news/NewsIcon.jsx'

const CHIPS = 6

const LOCATE = {
  denied: 'No tenemos permiso para ver tu ubicación. Elegí tu barrio de la lista.',
  far: 'No hay ningún barrio cargado cerca de donde estás. Elegí uno de la lista.',
  unavailable: 'No pudimos ubicarte. Elegí tu barrio de la lista.',
}

/** Los destacados primero; si entran todos, se muestran todos. */
function chipsFor(neighborhoods, selected) {
  if (neighborhoods.length <= CHIPS) return neighborhoods
  const featured = neighborhoods.filter((n) => n.featured)
  const list = (featured.length ? featured : neighborhoods).slice(0, CHIPS - 1)
  return !selected || list.includes(selected) ? list : [selected, ...list.slice(0, CHIPS - 2)]
}

export function NeighborhoodPicker() {
  const { neighborhoods, selected, select, locate } = useNeighborhood()
  const [open, setOpen] = useState(false)
  const [query, setQuery] = useState('')
  const [locating, setLocating] = useState(false)
  const [note, setNote] = useState('')
  const searchRef = useRef(null)

  // En el celular no: el teclado taparía la lista.
  useEffect(() => {
    if (open && window.matchMedia('(pointer: fine)').matches) searchRef.current?.focus()
  }, [open])

  const chips = chipsFor(neighborhoods, selected)
  const found = neighborhoods.filter((n) => foldText(n.name).includes(foldText(query).trim()))

  function choose(id) {
    select(id)
    setNote('')
    setOpen(false)
    setQuery('')
  }

  async function onLocate() {
    setLocating(true)
    setNote('')
    const result = await locate()
    setLocating(false)
    setNote(
      LOCATE[result.status] ||
        `El barrio cargado más cercano es ${result.hood.name}, a ${formatNear(result.km).toLowerCase().replace('muy cerca', 'pocos metros')}. Si no es el tuyo, elegí otro.`,
    )
  }

  return (
    <div className="tb-pick">
      <p className="tb-kicker">{selected ? 'Tu barrio' : 'Mi Trancas'}</p>
      <h3 key={selected?.id || 'none'} className="tb-name">
        <span>{selected ? selected.name : 'Hola, ¿en qué barrio vivís?'}</span>
      </h3>
      <p className="tb-lead">
        {selected ? 'Quedó guardado en este dispositivo.' : 'Elegilo y te mostramos lo que tenés cerca. Queda guardado solo en este dispositivo.'}
      </p>
      <div className="tb-chips" role="group" aria-label="Elegí tu barrio">
        {chips.map((n) => (
          <button key={n.id} type="button" className="tb-chip" aria-pressed={selected?.id === n.id} onClick={() => choose(n.id)}>
            {n.name}
          </button>
        ))}
        {chips.length < neighborhoods.length ? (
          <button type="button" className="tb-chip tb-chip--all" onClick={() => setOpen(true)}>
            <NewsIcon name="search" size={16} /> Ver los {neighborhoods.length}
          </button>
        ) : null}
      </div>
      <div className="tb-tools">
        <button type="button" className="tb-tool" onClick={onLocate} disabled={locating}>
          <IconLocate className="h-[18px] w-[18px]" />
          {locating ? 'Buscando dónde estás…' : 'Usar mi ubicación'}
        </button>
        {selected ? (
          <button type="button" className="tb-tool" onClick={() => choose('')}>
            Quitar mi barrio
          </button>
        ) : null}
      </div>
      <p className="tb-note" role="status">
        {note}
      </p>

      <EventDialog open={open} onClose={() => setOpen(false)} title="Elegí tu barrio">
        <label className="tb-search">
          <NewsIcon name="search" size={18} />
          <input
            type="search"
            ref={searchRef}
            value={query}
            placeholder="Buscar barrio"
            aria-label="Buscar barrio"
            onChange={(event) => setQuery(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === 'Enter' && found.length) choose(found[0].id)
            }}
          />
        </label>
        <ul className="tb-options">
          {found.map((n) => (
            <li key={n.id}>
              <button type="button" aria-pressed={selected?.id === n.id} onClick={() => choose(n.id)}>
                {n.name}
              </button>
            </li>
          ))}
        </ul>
        {found.length ? null : <p className="tb-none">Ningún barrio se llama así.</p>}
      </EventDialog>
    </div>
  )
}
