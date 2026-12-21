import { useEffect, useMemo, useState } from 'react'
import { fetchGastronomicCatalogContent } from '../services/gastronomicCatalogService.js'
import { fetchLodgingCatalogContent } from '../services/lodgingCatalogService.js'
import { fetchPublicMap } from '../services/mapPlacesService.js'
import { fetchTourismPlacesPublic } from '../services/tourismPlacesService.js'
import { getActiveGastronomyVenues } from '../data/gastronomicCatalogContent.js'
import { getActiveLodgingVenues } from '../data/lodgingCatalogContent.js'
import { mergeGuideMap } from '../utils/tourismMapLayers.js'

export function useGuideMapData() {
  const [state, setState] = useState({
    places: [],
    categories: [],
    attractions: [],
    gastronomy: [],
    lodging: [],
    loading: true,
  })

  useEffect(() => {
    let cancelled = false
    Promise.all([
      fetchPublicMap().catch(() => ({ places: [], categories: [] })),
      fetchTourismPlacesPublic().catch(() => []),
      fetchGastronomicCatalogContent().catch(() => ({})),
      fetchLodgingCatalogContent().catch(() => ({})),
    ]).then(([map, attractions, gastro, lodging]) => {
      if (cancelled) return
      const gastronomy = getActiveGastronomyVenues(gastro)
      const stays = getActiveLodgingVenues(lodging)
      const merged = mergeGuideMap({
        basePlaces: map.places || [],
        baseCategories: map.categories || [],
        attractions: Array.isArray(attractions) ? attractions : [],
        gastronomy,
        lodging: stays,
      })
      setState({
        places: merged.places,
        categories: merged.categories,
        attractions: Array.isArray(attractions) ? attractions : [],
        gastronomy,
        lodging: stays,
        loading: false,
      })
    })
    return () => {
      cancelled = true
    }
  }, [])

  return useMemo(() => state, [state])
}
