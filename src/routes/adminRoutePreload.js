function namedLazy(loader, exportName) {
  return () => loader().then((m) => ({ default: m[exportName] }))
}

export const adminRouteLoaders = {
  dashboard: namedLazy(() => import('../pages/admin/Dashboard.jsx'), 'Dashboard'),
  news: namedLazy(() => import('../pages/admin/AdminNews.jsx'), 'AdminNews'),
  works: namedLazy(() => import('../pages/admin/AdminWorks.jsx'), 'AdminWorks'),
  events: namedLazy(() => import('../pages/admin/AdminEvents.jsx'), 'AdminEvents'),
  newsStats: namedLazy(
    () => import('../pages/admin/AdminNewsStats.jsx'),
    'AdminNewsStats',
  ),
  areas: namedLazy(() => import('../pages/admin/AdminAreaProfiles.jsx'), 'AdminAreaProfiles'),
  history: namedLazy(() => import('../pages/admin/AdminHistory.jsx'), 'AdminHistory'),
  citizenAttention: namedLazy(
    () => import('../pages/admin/AdminCitizenAttention.jsx'),
    'AdminCitizenAttention',
  ),
  citizenInquiries: namedLazy(
    () => import('../pages/admin/AdminCitizenInquiries.jsx'),
    'AdminCitizenInquiries',
  ),
  civicReports: namedLazy(() => import('../pages/admin/AdminCivicReports.jsx'), 'AdminCivicReports'),
  civicCategories: namedLazy(
    () => import('../pages/admin/AdminCivicCategories.jsx'),
    'AdminCivicCategories',
  ),
  civicPolls: namedLazy(() => import('../pages/admin/AdminCivicPolls.jsx'), 'AdminCivicPolls'),
  services: namedLazy(() => import('../pages/admin/AdminServices.jsx'), 'AdminServices'),
  tourismPlaces: namedLazy(
    () => import('../pages/admin/AdminTourismPlaces.jsx'),
    'AdminTourismPlaces',
  ),
  tourismHome: namedLazy(
    () => import('../pages/admin/AdminTourismHome.jsx'),
    'AdminTourismHome',
  ),
  createNews: namedLazy(() => import('../pages/admin/CreateNews.jsx'), 'CreateNews'),
  editNews: namedLazy(() => import('../pages/admin/EditNews.jsx'), 'EditNews'),
  settingsLayout: namedLazy(
    () => import('../pages/admin/AdminSettingsLayout.jsx'),
    'AdminSettingsLayout',
  ),
  settingsHome: namedLazy(
    () => import('../pages/admin/AdminSettingsHome.jsx'),
    'AdminSettingsHome',
  ),
  settingsCategories: namedLazy(
    () => import('../pages/admin/AdminCategories.jsx'),
    'AdminCategories',
  ),
  settingsHomeBanners: namedLazy(
    () => import('../pages/admin/AdminSettingsHomeBanners.jsx'),
    'AdminSettingsHomeBanners',
  ),
  settingsHomeMap: namedLazy(
    () => import('../pages/admin/AdminMapPlaces.jsx'),
    'AdminMapPlaces',
  ),
  settingsHomeEmergency: namedLazy(
    () => import('../pages/admin/AdminSettingsHomeEmergency.jsx'),
    'AdminSettingsHomeEmergency',
  ),
  settingsHomeLive: namedLazy(
    () => import('../pages/admin/AdminSettingsHomeLive.jsx'),
    'AdminSettingsHomeLive',
  ),
  settingsNeighborhoods: namedLazy(
    () => import('../pages/admin/AdminSettingsNeighborhoods.jsx'),
    'AdminSettingsNeighborhoods',
  ),
  settingsIntendencia: namedLazy(
    () => import('../pages/admin/AdminIntendencia.jsx'),
    'AdminIntendencia',
  ),
  settingsLegisladorEste: namedLazy(
    () => import('../pages/admin/AdminLegisladorEste.jsx'),
    'AdminLegisladorEste',
  ),
  settingsConcejoDeliberante: namedLazy(
    () => import('../pages/admin/AdminConcejoDeliberante.jsx'),
    'AdminConcejoDeliberante',
  ),
  ofertaAcademica: namedLazy(
    () => import('../pages/admin/AdminOfertaAcademica.jsx'),
    'AdminOfertaAcademica',
  ),
  gastronomicCatalog: namedLazy(
    () => import('../pages/admin/AdminGastronomicCatalog.jsx'),
    'AdminGastronomicCatalog',
  ),
  lodgingCatalog: namedLazy(
    () => import('../pages/admin/AdminLodgingCatalog.jsx'),
    'AdminLodgingCatalog',
  ),
  fdc: namedLazy(() => import('../pages/admin/AdminFdc.jsx'), 'AdminFdc'),
  fdcSolicitudes: namedLazy(
    () => import('../pages/admin/AdminFdcStallApplications.jsx'),
    'AdminFdcStallApplications',
  ),
  fdcConsultas: namedLazy(
    () => import('../pages/admin/AdminFdcFaqInquiries.jsx'),
    'AdminFdcFaqInquiries',
  ),
  settingsUsers: namedLazy(() => import('../pages/admin/AdminUsers.jsx'), 'AdminUsers'),
  myAreaServices: namedLazy(
    () => import('../pages/admin/AdminMyAreaServices.jsx'),
    'AdminMyAreaServices',
  ),
  areaServiceEditor: namedLazy(
    () => import('../pages/admin/AdminAreaServiceEditor.jsx'),
    'AdminAreaServiceEditor',
  ),
}

export function preloadAdminRoute(key) {
  const loader = adminRouteLoaders[key]
  if (!loader) return Promise.resolve()
  return loader().catch(() => null)
}

export function preloadCommonAdminRoutes() {
  return Promise.allSettled([
    preloadAdminRoute('dashboard'),
    preloadAdminRoute('news'),
    preloadAdminRoute('areas'),
    preloadAdminRoute('settingsLayout'),
  ])
}
