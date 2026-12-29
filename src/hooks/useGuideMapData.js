import { useCallback, useEffect, useState } from 'react'
import { fetchMapPlaces } from '../services/mapPlacesService.js'
import { mergeGuideMap } from '../utils/tourismMapLayers.js'
import { loadTourism } from './useTourism.js'

const EMPTY = { places: [], categories: [], loading: true, failed: false }

async function loadGuide() {
  let failed = false
  const [map, attractions, gastronomy, lodging] = await Promise.all([
    fetchMapPlaces().catch(() => {
      failed = true
      return {}
    }),
    // Sin alguna de estas, el mapa muestra igual lo demás.
    loadTourism('atractivos').catch(() => []),
    loadTourism('gastronomia').catch(() => []),
    loadTourism('hospedajes').catch(() => []),
  ])
  return {
    ...mergeGuideMap({ basePlaces: map.places || [], baseCategories: map.categories || [], attractions, gastronomy, lodging }),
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
