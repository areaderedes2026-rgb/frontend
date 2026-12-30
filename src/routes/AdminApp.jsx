import { lazy, Suspense, useEffect } from 'react'
import { Navigate, Outlet, Route, Routes } from 'react-router-dom'
import { AdminLayout } from '../components/layout/AdminLayout.jsx'
import { Login } from '../pages/admin/Login.jsx'
import { ProtectedRoute } from './ProtectedRoute.jsx'
import { RequireAdminOutlet } from './RequireAdminOutlet.jsx'
import { RequireStaffOutlet } from './RequireStaffOutlet.jsx'
import { AdminIndexRedirect } from './AdminIndexRedirect.jsx'
import { NeighborhoodProvider } from '../context/NeighborhoodContext.jsx'
import { adminRouteLoaders } from './adminRoutePreload.js'

const Dashboard = lazy(adminRouteLoaders.dashboard)
const AdminNews = lazy(adminRouteLoaders.news)
const AdminWorks = lazy(adminRouteLoaders.works)
const AdminWorkEditor = lazy(adminRouteLoaders.workEditor)
const AdminEvents = lazy(adminRouteLoaders.events)
const AdminEventEditor = lazy(adminRouteLoaders.eventEditor)
const AdminNewsStats = lazy(adminRouteLoaders.newsStats)
const AdminAreaList = lazy(adminRouteLoaders.areas)
const AdminAreaEditor = lazy(adminRouteLoaders.areaEditor)
const AdminHistory = lazy(adminRouteLoaders.history)
const AdminCitizenAttention = lazy(adminRouteLoaders.citizenAttention)
const AdminCitizenInquiries = lazy(adminRouteLoaders.citizenInquiries)
const AdminCivicReports = lazy(adminRouteLoaders.civicReports)
const AdminCivicReport = lazy(adminRouteLoaders.civicReport)
const AdminCivicTypes = lazy(adminRouteLoaders.civicTypes)
const AdminCivicPolls = lazy(adminRouteLoaders.civicPolls)
const AdminCivicPollEditor = lazy(adminRouteLoaders.civicPollEditor)
const AdminServices = lazy(adminRouteLoaders.services)
const AdminTourismList = lazy(adminRouteLoaders.tourism)
const AdminTourismEditor = lazy(adminRouteLoaders.tourismEditor)
const AdminTourismGuide = lazy(adminRouteLoaders.tourismGuide)
const AdminNewsEditor = lazy(adminRouteLoaders.newsEditor)
const AdminNewsStories = lazy(adminRouteLoaders.newsStories)
const AdminNewsCategories = lazy(adminRouteLoaders.newsCategories)
const AdminNewsSettings = lazy(adminRouteLoaders.newsSettings)
const AdminSettingsLayout = lazy(adminRouteLoaders.settingsLayout)
const AdminSettingsHome = lazy(adminRouteLoaders.settingsHome)
const AdminMapPlaces = lazy(adminRouteLoaders.map)
const AdminMapLayers = lazy(adminRouteLoaders.mapLayers)
const AdminMapPlaceEditor = lazy(adminRouteLoaders.mapEditor)
const AdminSettingsHomeEmergency = lazy(adminRouteLoaders.settingsHomeEmergency)
const AdminSettingsHomeLive = lazy(adminRouteLoaders.settingsHomeLive)
const AdminNeighborhoods = lazy(adminRouteLoaders.barrios)
const AdminNeighborhoodEditor = lazy(adminRouteLoaders.barrioEditor)
const AdminIntendencia = lazy(adminRouteLoaders.settingsIntendencia)
const AdminLegisladorEste = lazy(adminRouteLoaders.settingsLegisladorEste)
const AdminConcejoDeliberante = lazy(adminRouteLoaders.settingsConcejoDeliberante)
const AdminOfertaAcademica = lazy(adminRouteLoaders.ofertaAcademica)
const AdminFdc = lazy(adminRouteLoaders.fdc)
const AdminFdcStallApplications = lazy(adminRouteLoaders.fdcSolicitudes)
const AdminFdcFaqInquiries = lazy(adminRouteLoaders.fdcConsultas)
const AdminUsers = lazy(adminRouteLoaders.settingsUsers)
const AdminMyAreaServices = lazy(adminRouteLoaders.myAreaServices)
const AdminAreaServiceEditor = lazy(adminRouteLoaders.areaServiceEditor)

function AdminRouteFallback() {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-6 text-sm text-slate-600 shadow-sm">
      Cargando sección...
    </div>
  )
}

function AdminNoIndex() {
  useEffect(() => {
    let robots = document.head.querySelector('meta[name="robots"]')
    if (!robots) {
      robots = document.createElement('meta')
      robots.setAttribute('name', 'robots')
      document.head.appendChild(robots)
    }
    robots.setAttribute('content', 'noindex, nofollow')
    document.title = 'Panel | Municipalidad de Trancas'
  }, [])
  return null
}

function Page(Component) {
  return (
    <Suspense fallback={<AdminRouteFallback />}>
      <Component />
    </Suspense>
  )
}

export default function AdminApp() {
  return (
    <>
      <AdminNoIndex />
      <Routes>
        <Route path="login" element={<Login />} />
        <Route element={<ProtectedRoute />}>
          <Route index element={<AdminIndexRedirect />} />
          <Route element={<AdminLayout />}>
            <Route path="my-area-services" element={Page(AdminMyAreaServices)} />
            <Route path="area-services/:areaSlug/:serviceId" element={Page(AdminAreaServiceEditor)} />
            <Route element={<RequireStaffOutlet />}>
              <Route path="dashboard" element={Page(Dashboard)} />
              <Route path="news" element={Page(AdminNews)} />
              {/* Obras elige entre los barrios cargados. */}
              <Route
                path="works"
                element={
                  <NeighborhoodProvider>
                    <Outlet />
                  </NeighborhoodProvider>
                }
              >
                <Route index element={Page(AdminWorks)} />
                <Route path="nueva" element={Page(AdminWorkEditor)} />
                <Route path="editar/:id" element={Page(AdminWorkEditor)} />
              </Route>
              <Route path="events" element={Page(AdminEvents)} />
              <Route path="events/create" element={Page(AdminEventEditor)} />
              <Route path="events/edit/:id" element={Page(AdminEventEditor)} />
              <Route path="news/stats" element={Page(AdminNewsStats)} />
              <Route path="areas" element={Page(AdminAreaList)} />
              <Route path="areas/nueva" element={Page(AdminAreaEditor)} />
              <Route path="areas/editar/:id" element={Page(AdminAreaEditor)} />
              <Route path="history" element={Page(AdminHistory)} />
              <Route path="citizen-attention" element={Page(AdminCitizenAttention)} />
              <Route path="citizen-inquiries" element={Page(AdminCitizenInquiries)} />
              <Route path="participacion" element={Page(AdminCivicReports)} />
              <Route path="participacion/reportes/:id" element={Page(AdminCivicReport)} />
              <Route path="participacion/encuestas" element={Page(AdminCivicPolls)} />
              <Route path="participacion/encuestas/nueva" element={Page(AdminCivicPollEditor)} />
              <Route path="participacion/encuestas/editar/:id" element={Page(AdminCivicPollEditor)} />
              <Route path="participacion/tipos" element={Page(AdminCivicTypes)} />
              <Route path="civic-reports" element={<Navigate to="/admin/participacion" replace />} />
              <Route path="civic-categories" element={<Navigate to="/admin/participacion/tipos" replace />} />
              <Route path="civic-polls" element={<Navigate to="/admin/participacion/encuestas" replace />} />
              <Route path="services" element={Page(AdminServices)} />
              <Route path="turismo" element={Page(AdminTourismList)} />
              <Route path="turismo/guia" element={Page(AdminTourismGuide)} />
              <Route path="turismo/:kind" element={Page(AdminTourismList)} />
              <Route path="turismo/:kind/nuevo" element={Page(AdminTourismEditor)} />
              <Route path="turismo/:kind/editar/:id" element={Page(AdminTourismEditor)} />
              {/* Antes eran cuatro secciones sueltas. */}
              <Route path="turismo/inicio" element={<Navigate to="/admin/turismo/guia" replace />} />
              <Route path="tourism-places" element={<Navigate to="/admin/turismo" replace />} />
              <Route path="oferta-academica" element={Page(AdminOfertaAcademica)} />
              <Route path="catalogo-gastronomico" element={<Navigate to="/admin/turismo/gastronomia" replace />} />
              <Route path="catalogo-hospedajes" element={<Navigate to="/admin/turismo/hospedajes" replace />} />
              <Route path="fdc" element={Page(AdminFdc)} />
              <Route path="gobierno" element={<Navigate to="/admin/gobierno/intendencia" replace />} />
              <Route path="gobierno/intendencia" element={Page(AdminIntendencia)} />
              <Route path="gobierno/concejo" element={Page(AdminConcejoDeliberante)} />
              <Route path="gobierno/legislador" element={Page(AdminLegisladorEste)} />
              {/* Antes eran tres secciones sueltas. */}
              <Route path="intendencia" element={<Navigate to="/admin/gobierno/intendencia" replace />} />
              <Route path="concejo-deliberante" element={<Navigate to="/admin/gobierno/concejo" replace />} />
              <Route path="legislador-este" element={<Navigate to="/admin/gobierno/legislador" replace />} />
              <Route path="fdc-solicitudes" element={Page(AdminFdcStallApplications)} />
              <Route path="fdc-consultas" element={Page(AdminFdcFaqInquiries)} />
              <Route path="news/create" element={Page(AdminNewsEditor)} />
              <Route path="news/edit/:id" element={Page(AdminNewsEditor)} />
              <Route path="news/stories" element={Page(AdminNewsStories)} />
              <Route path="news/categories" element={Page(AdminNewsCategories)} />
              <Route path="news/settings" element={Page(AdminNewsSettings)} />
              <Route path="mapa" element={Page(AdminMapPlaces)} />
              <Route path="mapa/capas" element={Page(AdminMapLayers)} />
              <Route path="mapa/nuevo" element={Page(AdminMapPlaceEditor)} />
              <Route path="mapa/editar/:id" element={Page(AdminMapPlaceEditor)} />
              <Route path="barrios" element={Page(AdminNeighborhoods)} />
              <Route path="barrios/nuevo" element={Page(AdminNeighborhoodEditor)} />
              <Route path="barrios/editar/:id" element={Page(AdminNeighborhoodEditor)} />
              <Route path="settings">
                <Route index element={Page(AdminSettingsHome)} />
                <Route element={Page(AdminSettingsLayout)}>
                <Route path="categories" element={<Navigate to="/admin/news/categories" replace />} />
                <Route path="home-banners" element={<Navigate to="/admin/settings" replace />} />
                <Route path="home-map" element={<Navigate to="/admin/mapa" replace />} />
                <Route path="home-emergency" element={Page(AdminSettingsHomeEmergency)} />
                <Route path="home-live" element={Page(AdminSettingsHomeLive)} />
                <Route path="home-neighborhoods" element={<Navigate to="/admin/barrios" replace />} />
                <Route path="intendencia" element={<Navigate to="/admin/gobierno/intendencia" replace />} />
                <Route path="legislador-este" element={<Navigate to="/admin/gobierno/legislador" replace />} />
                <Route
                  path="concejo-deliberante"
                  element={<Navigate to="/admin/gobierno/concejo" replace />}
                />
                <Route path="oferta-academica" element={<Navigate to="/admin/oferta-academica" replace />} />
                <Route
                  path="catalogo-gastronomico"
                  element={<Navigate to="/admin/turismo/gastronomia" replace />}
                />
                <Route
                  path="catalogo-hospedajes"
                  element={<Navigate to="/admin/turismo/hospedajes" replace />}
                />
                <Route path="history" element={<Navigate to="/admin/history" replace />} />
                <Route element={<RequireAdminOutlet />}>
                  <Route path="users" element={Page(AdminUsers)} />
                </Route>
                </Route>
              </Route>
            </Route>
          </Route>
        </Route>
      </Routes>
    </>
  )
}
