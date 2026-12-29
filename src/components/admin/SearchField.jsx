import { useEffect, useRef } from 'react'

/**
 * Buscador de las listas del panel. El texto lo maneja el campo y no la URL: el router la
 * actualiza con demora y, escribiendo rápido, se perdían letras.
 */
export function SearchField({ value, placeholder, onChange }) {
  const ref = useRef(null)
  useEffect(() => {
    // Cambios de afuera, como «Quitar los filtros». Mientras se escribe manda el campo.
    if (document.activeElement !== ref.current) ref.current.value = value
  }, [value])
  return (
    <input ref={ref} type="search" className="na-input" defaultValue={value} placeholder={placeholder} onChange={(event) => onChange(event.target.value)} />
  )
}
