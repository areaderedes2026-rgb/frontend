import { lazy, Suspense } from 'react'

const InteractiveMap = lazy(() =>
  import('./InteractiveMap.jsx').then((m) => ({ default: m.InteractiveMap })),
)

export function LazyInteractiveMap(props) {
  return (
    <Suspense
      fallback={
        <div
          className="city-media-skeleton min-h-[360px] rounded-[28px] min-[1200px]:min-h-[480px]"
          aria-busy="true"
          aria-label="Cargando mapa"
        />
      }
    >
      <InteractiveMap {...props} />
    </Suspense>
  )
}
