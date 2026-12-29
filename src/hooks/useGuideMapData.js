import { useCallback, useEffect, useState } from 'react'
import { fetchGastronomicCatalogContent } from '../services/gastronomicCatalogService.js'
import { fetchLodgingCatalogContent } from '../services/lodgingCatalogService.js'
import { fetchMapPlaces } from '../services/mapPlacesService.js'
import { fetchTourismPlacesPublic } from '../services/tourismPlacesService.js'
import { getActiveGastronomyVenues } from '../data/gastronomicCatalogContent.js'
import { getActiveLodgingVenues } from '../data/lodgingCatalogContent.js'
import { mergeGuideMap } from '../utils/tourismMapLayers.js'

const EMPTY = { places: [], categories: [], attractions: [], gastronomy: [], lodging: [], loading: true, failed: false }

async function loadGuide() {
  let failed = false
  const [map, attractions, gastro, stays] = await Promise.all([
    fetchMapPlaces().catch(() => {
      failed = true
      return {}
    }),
    // Sin alguna de estas, el mapa muestra igual lo demás.
    fetchTourismPlacesPublic().catch(() => []),
    fetchGastronomicCatalogContent().catch(() => ({})),
    fetchLodgingCatalogContent().catch(() => ({})),
  ])
  const guide = {
    attractions: Array.isArray(attractions) ? attractions : [],
    gastronomy: getActiveGastronomyVenues(gastro),
    lodging: getActiveLodgingVenues(stays),
  }
  return {
    ...guide,
    ...mergeGuideMap({ basePlaces: map.places || [], baseCategories: map.categories || [], ...guide }),
    loading: false,
    failed,
  }
}

/** Lugares del mapa junto con los de Turismo, Gastronomía y Hospedajes. */
export function useGuideMapData(enabled = true) {
  const [state, setState] = useState(EMPTY)
  const [attempt, setAttempt] = useState(0)

  useEffect(() => {
    if (!enabled) return undefined
    let cancelled = false
    loadGuide().then((next) => {
      if (!cancelled) setState(next)
    })
    return () => {
      cancelled = true
    }
  }, [enabled, attempt])

  const retry = useCallback(() => {
    setState(EMPTY)
    setAttempt((n) => n + 1)
  }, [])

  return { ...state, retry }
}
