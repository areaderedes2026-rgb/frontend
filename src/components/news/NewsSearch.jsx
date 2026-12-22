import { useEffect, useRef } from 'react'

export function NewsSearch({ value, onChange, onClose, open }) {
  const inputRef = useRef(null)

  useEffect(() => {
    if (open) inputRef.current?.focus()
  }, [open])

  if (!open) return null

  return (
    <div className="fixed inset-0 z-80 bg-city-ink/40 px-4 py-16 backdrop-blur-[2px]" role="dialog" aria-modal="true">
      <div className="mx-auto max-w-xl rounded-[24px] bg-white p-4 shadow-2xl">
        <label className="block text-[11px] font-bold uppercase tracking-[0.16em] text-city-muted">
          Buscar
          <input
            ref={inputRef}
            value={value}
            onChange={(e) => onChange(e.target.value)}
            placeholder="Título, barrio o tema"
            className="mt-2 h-12 w-full rounded-2xl border border-city-border bg-[#F7F8F4] px-4 text-base text-city-ink outline-none ring-city-blue focus:ring-2"
          />
        </label>
        <div className="mt-3 flex justify-end">
          <button
            type="button"
            onClick={onClose}
            className="h-11 rounded-full px-4 text-sm font-semibold text-city-muted hover:text-city-ink"
          >
            Cerrar
          </button>
        </div>
      </div>
    </div>
  )
}
