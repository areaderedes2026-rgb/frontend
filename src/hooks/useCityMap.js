import { useEffect, useMemo, useState } from 'react'
import { foldText } from '../data/neighborhoodsContent.js'
import { workStatusMeta } from '../data/worksCatalog.js'
import { fetchPublicEvents } from '../services/eventsService.js'
import { fetchPublicWorks } from '../services/worksService.js'
import { ROUTES } from '../utils/constants.js'
import { useGuideMapData } from './useGuideMapData.js'

const WORKS_LAYER = { slug: 'obras', name: 'Obras', icon: 'cone', color: '#B87A10' }

function workPlace(work) {
  const status = workStatusMeta(work.status)
  return {
    slug: `obra-${work.slug}`,
    aliases: [work.slug],
    name: work.title,
    categorySlug: WORKS_LAYER.slug,
    color: status.pin,
    note: status.label,
    address: work.locationLabel || '',
    description: '',
    lat: Number(work.lat),
    lng: Number(work.lng),
    imageUrl: work.imageUrl || '',
    internalPath: ROUTES.workDetail(work.slug),
  }
}

function eventAt(events, place) {
  const slugs = [place.slug, ...(place.aliases || [])]
  const name = foldText(place.name).trim()
  return events.find((event) => (event.mapPlaceSlug ? slugs.includes(event.mapPlaceSlug) : foldText(event.place).trim() === name))
}

/** Todo lo que va en el mapa de la ciudad: lugares, guía turística, obras y próximos eventos. */
export function useCityMap(enabled = true) {
  const guide = useGuideMapData(enabled)
  const [works, setWorks] = useState([])
  const [events, setEvents] = useState([])

  useEffect(() => {
    if (!enabled) return undefined
    let cancelled = false
    const fill = (request, set) =>
      request
        .then((list) => {
          if (!cancelled && Array.isArray(list)) set(list)
        })
        .catch(() => {})
    fill(fetchPublicWorks(), setWorks)
    fill(fetchPublicEvents(), setEvents)
    return () => {
      cancelled = true
    }
  }, [enabled])

  const { places, categories, loading, failed, retry } = guide
  return useMemo(() => {
    const onMap = works.filter((work) => work.isVisible !== false && Number(work.lat) && Number(work.lng)).map(workPlace)
    return {
      places: [...places, ...onMap].map((place) => ({ ...place, nextEvent: eventAt(events, place) })),
      categories: onMap.length ? [...categories, WORKS_LAYER] : categories,
      status: loading ? 'loading' : failed ? 'error' : 'ready',
      retry,
    }
  }, [places, categories, loading, failed, retry, works, events])
}
