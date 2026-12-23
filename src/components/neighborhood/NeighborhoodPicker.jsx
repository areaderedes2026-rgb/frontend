import { useEffect, useId, useRef, useState } from 'react'
import { useNeighborhood } from '../../context/NeighborhoodContext.jsx'
import { foldText, formatNear } from '../../data/neighborhoodsContent.js'
import { IconLocate, IconMapPin } from '../city/cityIcons.jsx'
import { EventDialog } from '../events/EventDialog.jsx'
import { NewsIcon } from '../news/NewsIcon.jsx'

const CHIPS = 5
const SEARCH_FROM = 7

const LOCATE = {
  denied: 'No tenemos permiso para ver tu ubicación. Elegí tu barrio de la lista.',
  far: 'No hay ningún barrio cargado cerca de donde estás. Elegí uno de la lista.',
  unavailable: 'No pudimos ubicarte. Elegí tu barrio de la lista.',
}

/** Lista de barrios, con buscador si son muchos. Flechas para moverse, Enter para elegir. */
function Options({ neighborhoods, selected, onChoose }) {
  const [query, setQuery] = useState('')
  const ref = useRef(null)
  const searchable = neighborhoods.length >= SEARCH_FROM
  const found = neighborhoods.filter((n) => foldText(n.name).includes(foldText(query).trim()))

  // En el celular no se enfoca el buscador: el teclado taparía la lista.
  useEffect(() => {
    const search = window.matchMedia('(pointer: fine)').matches && ref.current.querySelector('input')
    const target = search || ref.current.querySelector('[aria-pressed="true"]') || ref.current.querySelector('button')
    target?.focus({ preventScroll: true })
  }, [])

  function onKeyDown(event) {
    if (event.key === 'Enter' && event.target.tagName === 'INPUT' && found.length) {
      event.preventDefault()
      onChoose(found[0].id)
    }
    const step = { ArrowDown: 1, ArrowUp: -1 }[event.key]
    if (!step) return
    event.preventDefault()
    const stops = [...ref.current.querySelectorAll('input, button')]
    stops[(stops.indexOf(document.activeElement) + step + stops.length) % stops.length]?.focus()
  }

  return (
    <div ref={ref} onKeyDown={onKeyDown}>
      {searchable ? (
        <label className="tb-search">
          <NewsIcon name="search" size={18} />
          <input
            type="search"
            value={query}
            placeholder="Buscar barrio"
            aria-label="Buscar barrio"
            onChange={(event) => setQuery(event.target.value)}
          />
        </label>
      ) : null}
      <ul className="tb-options">
        {found.map((n) => (
          <li key={n.id}>
            <button type="button" aria-pressed={selected?.id === n.id} onClick={() => onChoose(n.id)}>
              {n.name}
            </button>
          </li>
        ))}
      </ul>
      {found.length ? null : <p className="tb-none">Ningún barrio se llama así.</p>}
    </div>
  )
}

export function NeighborhoodPicker() {
  const { neighborhoods, selected, select, locate } = useNeighborhood()
  const [open, setOpen] = useState('') // '' | 'menu' | 'sheet'
  const [locating, setLocating] = useState(false)
  const [note, setNote] = useState('')
  const boxRef = useRef(null)
  const buttonRef = useRef(null)
  const menuId = useId()

  useEffect(() => {
    if (open !== 'menu') return undefined
    const outside = (event) => {
      if (!boxRef.current?.contains(event.target)) setOpen('')
    }
    const escape = (event) => {
      if (event.key !== 'Escape') return
      // El encabezado también escucha Escape y se quedaría con el foco.
      event.stopImmediatePropagation()
      setOpen('')
      buttonRef.current?.focus()
    }
    document.addEventListener('pointerdown', outside)
    document.addEventListener('focusin', outside)
    document.addEventListener('keydown', escape, true)
    return () => {
      document.removeEventListener('pointerdown', outside)
      document.removeEventListener('focusin', outside)
      document.removeEventListener('keydown', escape, true)
    }
  }, [open])

  function choose(id) {
    select(id)
    setNote('')
    setOpen('')
    buttonRef.current?.focus({ preventScroll: true })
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

  const featured = neighborhoods.filter((n) => n.featured)
  const chips = (featured.length ? featured : neighborhoods).slice(0, CHIPS)
  const options = <Options neighborhoods={neighborhoods} selected={selected} onChoose={choose} />

  return (
    <div className="tb-stage">
      <p className="tb-kicker">{selected ? 'Estás viendo' : 'Mi Trancas'}</p>
      <h3 key={selected?.id || 'none'} className="tb-name">
        <span>{selected ? selected.name : 'Hola, ¿en qué barrio vivís?'}</span>
      </h3>
      <p className="tb-lead">
        {selected
          ? 'La próxima vez que entres, te mostramos este barrio.'
          : 'Elegilo y te mostramos su información. Sin registrarte.'}
      </p>

      <div className="tb-pick">
        <div className="tb-select" ref={boxRef}>
          <button
            ref={buttonRef}
            type="button"
            className="tb-select__btn"
            data-empty={selected ? undefined : ''}
            aria-expanded={Boolean(open)}
            aria-controls={open === 'menu' ? menuId : undefined}
            onClick={() => setOpen(open ? '' : window.matchMedia('(max-width: 767px)').matches ? 'sheet' : 'menu')}
          >
            <IconMapPin className="h-5 w-5" />
            <span>
              <small>Tu barrio</small>
              <b>{selected ? selected.name : 'Elegí tu barrio'}</b>
            </span>
            <NewsIcon name="down" size={18} />
          </button>
          {open === 'menu' ? (
            <div className="tb-menu" id={menuId}>
              {options}
            </div>
          ) : null}
        </div>
        <div className="tb-chips" role="group" aria-label="Barrios destacados">
          {chips.map((n) => (
            <button key={n.id} type="button" className="tb-chip" aria-pressed={selected?.id === n.id} onClick={() => choose(n.id)}>
              {n.name}
            </button>
          ))}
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
      </div>

      <EventDialog open={open === 'sheet'} onClose={() => setOpen('')} title="Elegí tu barrio">
        {options}
      </EventDialog>
    </div>
  )
}
