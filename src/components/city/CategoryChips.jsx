import { useEffect, useId, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { HOME_VISIBLE_PRINCIPAL_NAMES, isHomeVisiblePrincipal } from '../../data/newsTaxonomy.js'

const CHIP =
  'inline-flex h-11 min-h-11 shrink-0 snap-start items-center rounded-full border px-3.5 text-sm font-semibold transition'

function ChipButton({ active, onClick, children, id }) {
  return (
    <button
      type="button"
      id={id}
      aria-pressed={active}
      onClick={onClick}
      className={`${CHIP} ${
        active
          ? 'border-city-ink bg-city-ink text-white'
          : 'border-city-border bg-white text-city-ink hover:border-city-ink/30'
      }`}
    >
      {children}
    </button>
  )
}

export function CategoryChips({
  categories = [],
  value,
  onChange,
  maxVisible = 6,
  className = '',
}) {
  const [moreOpen, setMoreOpen] = useState(false)
  const wrapRef = useRef(null)
  const moreId = useId()

  const visibleSet = new Set(
    HOME_VISIBLE_PRINCIPAL_NAMES.map((n) => n.toLowerCase()),
  )
  const ordered = [...categories]
  const primary = ordered
    .filter((name) => isHomeVisiblePrincipal(name) || visibleSet.has(String(name).toLowerCase()))
    .slice(0, maxVisible)
  const rest = ordered.filter((name) => !primary.includes(name))
  const moreActive = rest.includes(value)

  useEffect(() => {
    if (!moreOpen) return undefined
    function onKey(e) {
      if (e.key === 'Escape') setMoreOpen(false)
    }
    function onPointer(e) {
      if (!wrapRef.current?.contains(e.target)) setMoreOpen(false)
    }
    document.addEventListener('keydown', onKey)
    document.addEventListener('pointerdown', onPointer)
    return () => {
      document.removeEventListener('keydown', onKey)
      document.removeEventListener('pointerdown', onPointer)
    }
  }, [moreOpen])

  return (
    <div ref={wrapRef} className={`relative min-w-0 ${className}`}>
      <div
        className="city-chip-fade city-chip-scroll flex gap-2 overflow-x-auto"
        role="group"
        aria-label="Filtrar noticias por tema"
      >
        <ChipButton active={value === 'all'} onClick={() => onChange('all')}>
          Todo
        </ChipButton>
        {primary.map((name) => (
          <ChipButton key={name} active={value === name} onClick={() => onChange(name)}>
            {name}
          </ChipButton>
        ))}
        {rest.length ? (
          <ChipButton
            id={moreId}
            active={moreActive || moreOpen}
            onClick={() => setMoreOpen((v) => !v)}
          >
            Más temas ▾
          </ChipButton>
        ) : null}
      </div>

      {moreOpen && rest.length ? (
        <>
          <div className="absolute right-0 top-[calc(100%+8px)] z-40 hidden min-w-[220px] rounded-2xl border border-city-border bg-white p-2 shadow-city-card min-[1200px]:block">
            {rest.map((name) => (
              <button
                key={name}
                type="button"
                className={`flex min-h-11 w-full items-center rounded-xl px-3 text-left text-sm font-semibold ${
                  value === name ? 'bg-city-ink text-white' : 'text-city-ink hover:bg-[#F4F5F0]'
                }`}
                onClick={() => {
                  onChange(name)
                  setMoreOpen(false)
                }}
              >
                {name}
              </button>
            ))}
          </div>
          {createPortal(
            <div className="fixed inset-0 z-[80] min-[1200px]:hidden">
              <button
                type="button"
                className="absolute inset-0 bg-black/40"
                aria-label="Cerrar temas"
                onClick={() => setMoreOpen(false)}
              />
              <div className="absolute inset-x-0 bottom-0 rounded-t-3xl bg-white p-4 pb-[max(1rem,env(safe-area-inset-bottom))] shadow-2xl">
                <div className="mx-auto mb-3 h-1.5 w-12 rounded-full bg-[#E3E5DD]" />
                <p className="mb-3 text-sm font-bold text-city-ink">Más temas</p>
                <div className="grid gap-2">
                  {rest.map((name) => (
                    <button
                      key={name}
                      type="button"
                      className={`flex min-h-11 items-center rounded-2xl px-4 text-left text-sm font-semibold ${
                        value === name ? 'bg-city-ink text-white' : 'bg-[#F4F5F0] text-city-ink'
                      }`}
                      onClick={() => {
                        onChange(name)
                        setMoreOpen(false)
                      }}
                    >
                      {name}
                    </button>
                  ))}
                </div>
              </div>
            </div>,
            document.body,
          )}
        </>
      ) : null}
    </div>
  )
}
