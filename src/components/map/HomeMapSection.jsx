import { useEffect, useRef, useState } from 'react'
import { useCityMap } from '../../hooks/useCityMap.js'
import { SectionHeader } from '../city/SectionHeader.jsx'
import { Container } from '../ui/Container.jsx'
import { LazyInteractiveMap, MapWait } from './LazyInteractiveMap.jsx'

export function HomeMapSection() {
  const ref = useRef(null)
  const [near, setNear] = useState(false)
  const map = useCityMap(near)

  // El mapa se descarga recién cuando el vecino se acerca a la sección.
  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return
        setNear(true)
        observer.disconnect()
      },
      { rootMargin: '700px' },
    )
    observer.observe(ref.current)
    return () => observer.disconnect()
  }, [])

  return (
    <section id="mapa" className="city-section" aria-labelledby="titulo-mapa-inicio">
      <Container>
        <SectionHeader
          title="Todo Trancas"
          highlight="en un mapa."
          titleId="titulo-mapa-inicio"
          description="Buscá un lugar o elegí qué querés ver: te mostramos dónde queda y cómo llegar."
        />
        <div ref={ref} className="mt-6 lg:mt-8">
          {near ? (
            <LazyInteractiveMap places={map.places} categories={map.categories} status={map.status} onRetry={map.retry} />
          ) : (
            <MapWait />
          )}
        </div>
      </Container>
    </section>
  )
}
