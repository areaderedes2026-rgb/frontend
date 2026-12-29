import { useCallback } from 'react'
import { useSearchParams } from 'react-router-dom'
import { LazyInteractiveMap } from '../components/map/LazyInteractiveMap.jsx'
import { useCityMap } from '../hooks/useCityMap.js'

export function MapPage() {
  const [params, setParams] = useSearchParams()
  const map = useCityMap()

  // La dirección siempre lleva a lo que se está viendo: se puede guardar o compartir.
  const sync = useCallback(
    ({ slug, layer }) =>
      setParams((prev) => {
        const next = new URLSearchParams(prev)
        for (const [key, value] of [['lugar', slug], ['capa', layer]]) {
          if (value) next.set(key, value)
          else next.delete(key)
        }
        return next
      }, { replace: true, preventScrollReset: true }),
    [setParams],
  )

  return (
    <div className="mx-auto w-full max-w-[1640px] max-lg:-mb-12 max-lg:sm:-mb-16 lg:-mb-6 lg:px-6">
      <LazyInteractiveMap
        variant="full"
        heading={<h1 className="mb-4 font-display text-[26px] font-bold tracking-[-0.025em] text-city-ink max-lg:sr-only">Mapa de Trancas</h1>}
        places={map.places}
        categories={map.categories}
        status={map.status}
        onRetry={map.retry}
        initialSlug={params.get('lugar') || ''}
        initialLayer={params.get('capa') || ''}
        onChange={sync}
      />
    </div>
  )
}
