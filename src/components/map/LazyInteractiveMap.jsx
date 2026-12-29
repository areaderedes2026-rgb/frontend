import { lazy, Suspense } from 'react'

const InteractiveMap = lazy(() => import('./InteractiveMap.jsx').then((m) => ({ default: m.InteractiveMap })))

/** Ocupa el lugar del mapa mientras se descarga, para que la página no salte. */
export function MapWait({ full = false }) {
  return (
    <div
      className={`city-media-skeleton rounded-[24px] ${
        full ? 'h-[calc(100dvh-var(--navbar-h,5.5rem)-3.25rem)] min-h-[460px]' : 'h-[calc(min(66svh,520px)+186px)] lg:h-[660px] lg:rounded-[28px]'
      }`}
      aria-busy="true"
      aria-label="Cargando el mapa"
    />
  )
}

export function LazyInteractiveMap(props) {
  return (
    <Suspense fallback={<MapWait full={props.variant === 'full'} />}>
      <InteractiveMap {...props} />
    </Suspense>
  )
}
