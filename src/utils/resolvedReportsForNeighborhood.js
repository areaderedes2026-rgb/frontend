/**
 * Preparado para «Tu barrio»: reportes resueltos de un barrio.
 * No se muestra todavía en NeighborhoodSection.
 */
export function getResolvedReportsForNeighborhood(reports, neighborhoodId) {
  const id = String(neighborhoodId || '').trim()
  if (!id || !Array.isArray(reports)) return []
  return reports.filter(
    (r) => r.status === 'resolved' && String(r.neighborhoodId || '') === id,
  )
}
