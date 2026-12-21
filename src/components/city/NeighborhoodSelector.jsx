import { useEffect, useId, useMemo, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { foldText } from '../../data/neighborhoodsContent.js'
import {
  IconChevron,
  IconClose,
  IconLocate,
  IconMapPin,
  IconSearch,
} from './cityIcons.jsx'

function useIsMobile() {
  const [mobile, setMobile] = useState(() =>
    typeof window !== 'undefined' ? window.matchMedia('(max-width: 767px)').matches : false,
  )
  useEffect(() => {
    const mq = window.matchMedia('(max-width: 767px)')
    const onChange = () => setMobile(mq.matches)
    mq.addEventListener?.('change', onChange)
    return () => mq.removeEventListener?.('change', onChange)
  }, [])
  return mobile
}

export function NeighborhoodSelector({
  neighborhoods = [],
  selected,
  onSelect,
  onUseLocation,
  className = '',
}) {
  const mobile = useIsMobile()
  const listId = useId()
  const inputId = useId()
  const [open, setOpen] = useState(false)
  const [query, setQuery] = useState('')
  const [active, setActive] = useState(0)
  const rootRef = useRef(null)
  const searchRef = useRef(null)
  const dragStart = useRef(null)
  const featured = neighborhoods.filter((n) => n.featured).slice(0, 5)
  const extra = Math.max(0, neighborhoods.length - featured.length)
  const filtered = useMemo(() => {
    const q = foldText(query)
    if (!q) return neighborhoods
    return neighborhoods.filter((n) => foldText(n.name).includes(q) || foldText(n.slug).includes(q))
  }, [neighborhoods, query])
  const empty = !selected
  const label = selected?.name || 'Elegí tu barrio'

  useEffect(() => {
    if (!open) return
    const t = window.requestAnimationFrame(() => searchRef.current?.focus())
    function onKey(e) {
      if (e.key === 'Escape') {
        e.preventDefault()
        setOpen(false)
      }
    }
    document.addEventListener('keydown', onKey)
    return () => {
      window.cancelAnimationFrame(t)
      document.removeEventListener('keydown', onKey)
    }
  }, [open])

  useEffect(() => {
    if (!open || mobile) return
    function onDoc(e) {
      if (rootRef.current && !rootRef.current.contains(e.target)) setOpen(false)
    }
    document.addEventListener('mousedown', onDoc)
    return () => document.removeEventListener('mousedown', onDoc)
  }, [mobile, open])

  useEffect(() => {
    document.body.style.overflow = open && mobile ? 'hidden' : ''
    return () => {
      document.body.style.overflow = ''
    }
  }, [mobile, open])

  function choose(item) {
    onSelect?.(item.slug)
    setOpen(false)
    setQuery('')
  }

  function onComboboxKey(e) {
    if (e.key === 'ArrowDown') {
      e.preventDefault()
      setOpen(true)
      setActive((i) => Math.min(filtered.length - 1, i + 1))
    } else if (e.key === 'ArrowUp') {
      e.preventDefault()
      setActive((i) => Math.max(0, i - 1))
    } else if (e.key === 'Enter') {
      e.preventDefault()
      if (open && filtered[active]) choose(filtered[active])
      else setOpen(true)
    }
  }

  const list = (
    <ul id={listId} role="listbox" className="max-h-72 overflow-y-auto py-1">
      {filtered.length ? (
        filtered.map((item, idx) => (
          <li key={item.id} role="presentation">
            <button
              type="button"
              role="option"
              aria-selected={selected?.id === item.id}
              className={`flex min-h-11 w-full items-center px-4 text-left text-sm font-semibold ${
                idx === active ? 'bg-city-blue-soft text-city-ink' : 'text-city-ink hover:bg-slate-50'
              }`}
              onMouseEnter={() => setActive(idx)}
              onClick={() => choose(item)}
            >
              {item.name}
            </button>
          </li>
        ))
      ) : (
        <li className="px-4 py-3 text-sm text-city-muted">Sin coincidencias.</li>
      )}
    </ul>
  )

  const sheet =
    typeof document !== 'undefined' &&
    mobile &&
    createPortal(
      <div className={`fixed inset-0 z-[90] ${open ? '' : 'pointer-events-none'}`} aria-hidden={!open}>
        <button
          type="button"
          className={`absolute inset-0 bg-[#071018]/50 transition-opacity ${open ? 'opacity-100' : 'opacity-0'}`}
          aria-label="Cerrar barrios"
          onClick={() => setOpen(false)}
        />
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Elegir barrio"
          inert={open ? undefined : true}
          className={`absolute inset-x-0 bottom-0 rounded-t-[28px] bg-white pb-[max(1rem,env(safe-area-inset-bottom))] shadow-city-card transition-transform duration-300 ${
            open ? 'translate-y-0' : 'translate-y-full'
          }`}
          onTouchStart={(e) => {
            dragStart.current = e.touches[0].clientY
          }}
          onTouchEnd={(e) => {
            const y = e.changedTouches[0]?.clientY
            if (dragStart.current != null && y - dragStart.current > 80) setOpen(false)
            dragStart.current = null
          }}
        >
          <div className="mx-auto mt-2 h-1.5 w-12 rounded-full bg-slate-200" aria-hidden />
          <div className="flex items-center justify-between px-4 pt-3">
            <p className="text-base font-bold text-city-ink">Tu barrio</p>
            <button
              type="button"
              className="inline-flex h-11 w-11 items-center justify-center rounded-full hover:bg-slate-50"
              aria-label="Cerrar"
              onClick={() => setOpen(false)}
            >
              <IconClose />
            </button>
          </div>
          <div className="px-4 pt-2">
            <label className="flex min-h-12 items-center gap-2 rounded-2xl border border-city-border bg-[#F7F8F3] px-3">
              <IconSearch className="h-4 w-4 text-city-muted" />
              <input
                ref={searchRef}
                id={inputId}
                value={query}
                onChange={(e) => {
                  setQuery(e.target.value)
                  setActive(0)
                }}
                placeholder="Buscar barrio"
                className="min-w-0 flex-1 bg-transparent text-base text-city-ink outline-none"
              />
            </label>
          </div>
          <div className="mt-2">{list}</div>
        </div>
      </div>,
      document.body,
    )

  return (
    <div
      ref={rootRef}
      className={`flex h-full flex-col rounded-[24px] bg-city-ink p-6 text-white min-[768px]:p-8 min-[1200px]:rounded-[28px] min-[1200px]:p-[34px] ${className}`}
    >
      <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-white/50">Mi Trancas</p>
      <div className="mt-3 flex flex-col gap-4 min-[768px]:flex-row min-[768px]:items-start min-[768px]:justify-between min-[1200px]:flex-col min-[1200px]:flex-1">
        <div className="min-w-0 max-w-md">
          <h3 className="font-display text-[28px] font-bold leading-[1.05] tracking-[-0.025em] min-[1200px]:text-[40px]">
            Hola, ¿en qué barrio vivís?
          </h3>
          <p className="mt-2 text-sm leading-relaxed text-white/70">
            Guardamos tu preferencia en este dispositivo. Sin registrarte.
          </p>
        </div>
        <div className="min-[768px]:w-[min(100%,20rem)] min-[1200px]:mt-auto min-[1200px]:w-full">
          <div className="city-chip-scroll mb-3 flex gap-2 overflow-x-auto scroll-smooth snap-x snap-mandatory min-[768px]:flex-wrap min-[768px]:overflow-visible">
            {featured.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelect?.(item.slug)}
                className={`inline-flex h-11 shrink-0 snap-start items-center rounded-full border px-3.5 text-sm font-semibold transition ${
                  selected?.id === item.id
                    ? 'border-white bg-white text-city-ink'
                    : 'border-[#2A4058] bg-transparent text-white hover:border-white/40'
                }`}
              >
                {item.name}
              </button>
            ))}
            {extra > 0 ? (
              <button
                type="button"
                onClick={() => setOpen(true)}
                className="inline-flex h-11 shrink-0 snap-start items-center rounded-full border border-[#2A4058] px-3.5 text-sm font-semibold text-white hover:border-white/40"
              >
                + más
              </button>
            ) : null}
          </div>
          <div className="relative">
            <button
              type="button"
              className={`flex min-h-14 w-full items-center gap-3 rounded-[18px] bg-white px-4 text-left text-city-ink focus:outline-none focus-visible:ring-2 focus-visible:ring-city-blue ${
                empty ? 'city-select-nudge' : ''
              }`}
              role="combobox"
              aria-haspopup="listbox"
              aria-autocomplete="list"
              aria-expanded={open}
              aria-controls={listId}
              aria-label="Elegir barrio"
              onClick={() => setOpen((v) => !v)}
              onKeyDown={onComboboxKey}
            >
              <IconMapPin className="h-5 w-5 shrink-0 text-city-blue" />
              <span className="min-w-0 flex-1">
                <span className="block text-[10px] font-semibold uppercase tracking-[0.14em] text-city-muted">
                  Tu barrio
                </span>
                <span className="block truncate font-bold">{label}</span>
              </span>
              <IconChevron down className={`h-4 w-4 text-city-muted transition ${open ? 'rotate-180' : ''}`} />
            </button>
            {!mobile && open ? (
              <div className="absolute left-0 right-0 top-[calc(100%+8px)] z-30 overflow-hidden rounded-2xl border border-city-border bg-white shadow-city-card">
                <div className="border-b border-city-border p-2">
                  <label className="flex min-h-11 items-center gap-2 rounded-xl bg-[#F7F8F3] px-3">
                    <IconSearch className="h-4 w-4 text-city-muted" />
                    <input
                      ref={searchRef}
                      role="combobox"
                      aria-autocomplete="list"
                      aria-expanded={open}
                      aria-controls={listId}
                      value={query}
                      onChange={(e) => {
                        setQuery(e.target.value)
                        setActive(0)
                      }}
                      onKeyDown={onComboboxKey}
                      placeholder="Buscar barrio"
                      className="min-w-0 flex-1 bg-transparent text-sm text-city-ink outline-none"
                    />
                  </label>
                </div>
                {list}
              </div>
            ) : null}
          </div>
          {typeof onUseLocation === 'function' ? (
            <button
              type="button"
              onClick={() => onUseLocation()}
              className="mt-2 inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-white/80 hover:text-white"
            >
              <IconLocate />
              Usar mi ubicación
            </button>
          ) : null}
        </div>
      </div>
      {sheet}
    </div>
  )
}
