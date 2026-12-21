function namedLazy(loader, exportName) {
  return () => loader().then((m) => ({ default: m[exportName] }))
}

export const publicRouteLoaders = {
  events: namedLazy(() => import('../pages/events/AgendaPage.jsx'), 'AgendaPage'),
  history: namedLazy(() => import('../pages/History.jsx'), 'History'),
  tourism: namedLazy(() => import('../pages/tourism/Turismo.jsx'), 'Turismo'),
  tourismPlaceDetail: namedLazy(
    () => import('../pages/tourism/TourismPlaceDetail.jsx'),
    'TourismPlaceDetail',
  ),
  areasIndex: namedLazy(() => import('../pages/areas/AreasIndex.jsx'), 'AreasIndex'),
  areaDetail: namedLazy(() => import('../pages/areas/AreaDetail.jsx'), 'AreaDetail'),
  areaOfficeDetail: namedLazy(
    () => import('../pages/areas/AreaOfficeDetail.jsx'),
    'AreaOfficeDetail',
  ),
  areaServiceDetail: namedLazy(
    () => import('../pages/areas/AreaServiceDetail.jsx'),
    'AreaServiceDetail',
  ),
  governmentIntendencia: namedLazy(
    () => import('../pages/government/Intendencia.jsx'),
    'Intendencia',
  ),
  governmentLegisladorEste: namedLazy(
    () => import('../pages/government/LegisladorEste.jsx'),
    'LegisladorEste',
  ),
  governmentConcejoDeliberante: namedLazy(
    () => import('../pages/government/ConcejoDeliberante.jsx'),
    'ConcejoDeliberante',
  ),
  governmentOfertaAcademica: namedLazy(
    () => import('../pages/government/OfertaAcademica.jsx'),
    'OfertaAcademica',
  ),
  gastronomy: namedLazy(
    () => import('../pages/gastronomy/CatalogoGastronomico.jsx'),
    'CatalogoGastronomico',
  ),
  lodging: namedLazy(
    () => import('../pages/lodging/CatalogoHospedajes.jsx'),
    'CatalogoHospedajes',
  ),
  fdc: namedLazy(() => import('../pages/fdc/FiestaDelCaballo.jsx'), 'FiestaDelCaballo'),
  newsList: namedLazy(() => import('../pages/news/NewsList.jsx'), 'NewsList'),
  newsDetail: namedLazy(() => import('../pages/news/NewsDetail.jsx'), 'NewsDetail'),
  worksList: namedLazy(() => import('../pages/works/WorksList.jsx'), 'WorksList'),
  workDetail: namedLazy(() => import('../pages/works/WorkDetail.jsx'), 'WorkDetail'),
  mapPage: namedLazy(() => import('../pages/MapPage.jsx'), 'MapPage'),
  eventDetail: namedLazy(() => import('../pages/events/EventDetail.jsx'), 'EventDetail'),
  participa: namedLazy(() => import('../pages/Participa.jsx'), 'Participa'),
}

export function preloadPublicRoute(key) {
  const loader = publicRouteLoaders[key]
  if (!loader) return Promise.resolve()
  return loader().catch(() => null)
}

export function preloadCommonPublicRoutes() {
  return Promise.allSettled([
    preloadPublicRoute('events'),
    preloadPublicRoute('history'),
    preloadPublicRoute('tourism'),
    preloadPublicRoute('areasIndex'),
    preloadPublicRoute('newsList'),
  ])
}
