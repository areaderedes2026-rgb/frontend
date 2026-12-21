import { lazy, Suspense } from 'react'
import { Navigate, Route, Routes, useParams } from 'react-router-dom'
import { MainLayout } from '../components/layout/MainLayout.jsx'
import { AdminLayout } from '../components/layout/AdminLayout.jsx'
import { ProtectedRoute } from './ProtectedRoute.jsx'
import { Home } from '../pages/Home.jsx'
import { ServicesLayout } from '../pages/ServicesLayout.jsx'
import { Services } from '../pages/Services.jsx'
import { ServicesCategoryPage } from '../pages/ServicesCategoryPage.jsx'
import { AtencionCiudadano } from '../pages/AtencionCiudadano.jsx'
import { Login } from '../pages/admin/Login.jsx'
import { RequireAdminOutlet } from './RequireAdminOutlet.jsx'
import { RequireStaffOutlet } from './RequireStaffOutlet.jsx'
import { AdminIndexRedirect } from './AdminIndexRedirect.jsx'
import { NotFound } from '../pages/NotFound.jsx'
import { adminRouteLoaders } from './adminRoutePreload.js'
import { publicRouteLoaders } from './publicRoutePreload.js'
import { useFdcPublic } from '../hooks/useFdcPublic.js'

const Dashboard = lazy(adminRouteLoaders.dashboard)
const AdminNews = lazy(adminRouteLoaders.news)
const AdminWorks = lazy(adminRouteLoaders.works)
const AdminEvents = lazy(adminRouteLoaders.events)
const AdminNewsStats = lazy(adminRouteLoaders.newsStats)
const AdminAreaProfiles = lazy(adminRouteLoaders.areas)
const AdminHistory = lazy(adminRouteLoaders.history)
const AdminCitizenAttention = lazy(adminRouteLoaders.citizenAttention)
const AdminCitizenInquiries = lazy(adminRouteLoaders.citizenInquiries)
const AdminCivicReports = lazy(adminRouteLoaders.civicReports)
const AdminCivicCategories = lazy(adminRouteLoaders.civicCategories)
const AdminCivicPolls = lazy(adminRouteLoaders.civicPolls)
const AdminServices = lazy(adminRouteLoaders.services)
const AdminTourismPlaces = lazy(adminRouteLoaders.tourismPlaces)
const AdminTourismHome = lazy(adminRouteLoaders.tourismHome)
const CreateNews = lazy(adminRouteLoaders.createNews)
const EditNews = lazy(adminRouteLoaders.editNews)
const AdminSettingsLayout = lazy(adminRouteLoaders.settingsLayout)
const AdminSettingsHome = lazy(adminRouteLoaders.settingsHome)
const AdminCategories = lazy(adminRouteLoaders.settingsCategories)
const AdminSettingsHomeBanners = lazy(adminRouteLoaders.settingsHomeBanners)
const AdminSettingsHomeMap = lazy(adminRouteLoaders.settingsHomeMap)
const AdminSettingsHomeEmergency = lazy(adminRouteLoaders.settingsHomeEmergency)
const AdminSettingsHomeLive = lazy(adminRouteLoaders.settingsHomeLive)
const AdminSettingsNeighborhoods = lazy(adminRouteLoaders.settingsNeighborhoods)
const AdminIntendencia = lazy(adminRouteLoaders.settingsIntendencia)
const AdminLegisladorEste = lazy(adminRouteLoaders.settingsLegisladorEste)
const AdminConcejoDeliberante = lazy(adminRouteLoaders.settingsConcejoDeliberante)
const AdminOfertaAcademica = lazy(adminRouteLoaders.ofertaAcademica)
const AdminGastronomicCatalog = lazy(adminRouteLoaders.gastronomicCatalog)
const AdminLodgingCatalog = lazy(adminRouteLoaders.lodgingCatalog)
const AdminFdc = lazy(adminRouteLoaders.fdc)
const AdminFdcStallApplications = lazy(adminRouteLoaders.fdcSolicitudes)
const AdminFdcFaqInquiries = lazy(adminRouteLoaders.fdcConsultas)
const AdminUsers = lazy(adminRouteLoaders.settingsUsers)
const AdminMyAreaServices = lazy(adminRouteLoaders.myAreaServices)
const AdminAreaServiceEditor = lazy(adminRouteLoaders.areaServiceEditor)
const History = lazy(publicRouteLoaders.history)
const Turismo = lazy(publicRouteLoaders.tourism)
const Events = lazy(publicRouteLoaders.events)
const TourismPlaceDetail = lazy(publicRouteLoaders.tourismPlaceDetail)
const AreasIndex = lazy(publicRouteLoaders.areasIndex)
const AreaDetail = lazy(publicRouteLoaders.areaDetail)
const AreaOfficeDetail = lazy(publicRouteLoaders.areaOfficeDetail)
const AreaServiceDetail = lazy(publicRouteLoaders.areaServiceDetail)
const Intendencia = lazy(publicRouteLoaders.governmentIntendencia)
const LegisladorEste = lazy(publicRouteLoaders.governmentLegisladorEste)
const ConcejoDeliberante = lazy(publicRouteLoaders.governmentConcejoDeliberante)
const OfertaAcademica = lazy(publicRouteLoaders.governmentOfertaAcademica)
const CatalogoGastronomico = lazy(publicRouteLoaders.gastronomy)
const CatalogoHospedajes = lazy(publicRouteLoaders.lodging)
const FiestaDelCaballo = lazy(publicRouteLoaders.fdc)
const NewsList = lazy(publicRouteLoaders.newsList)
const NewsDetail = lazy(publicRouteLoaders.newsDetail)
const WorksList = lazy(publicRouteLoaders.worksList)
const WorkDetail = lazy(publicRouteLoaders.workDetail)
const MapPage = lazy(publicRouteLoaders.mapPage)
const EventDetail = lazy(publicRouteLoaders.eventDetail)
const Participa = lazy(publicRouteLoaders.participa)

function LegacyTourismPlaceRedirect() {
  const { slug = '' } = useParams()
  return <Navigate to={`/turismo/atractivos/${encodeURIComponent(slug)}`} replace />
}

function AdminRouteFallback() {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-6 text-sm text-slate-600 shadow-sm">
      Cargando sección...
    </div>
  )
}

function PublicFdcRoute() {
  const { isPublic, ready } = useFdcPublic()
  if (!ready) return <PublicRouteFallback />
  if (!isPublic) return <NotFound />
  return (
    <Suspense fallback={<PublicRouteFallback />}>
      <FiestaDelCaballo />
    </Suspense>
  )
}

function PublicRouteFallback() {
  return (
    <div className="mx-auto max-w-5xl px-4 py-6 text-sm text-slate-600 sm:px-6">
      Cargando contenido...
    </div>
  )
}

export function AppRouter() {
  return (
    <Routes>
      <Route path="/admin/login" element={<Login />} />

      <Route path="/admin" element={<ProtectedRoute />}>
        <Route index element={<AdminIndexRedirect />} />
        <Route element={<AdminLayout />}>
          <Route
            path="my-area-services"
            element={
              <Suspense fallback={<AdminRouteFallback />}>
                <AdminMyAreaServices />
              </Suspense>
            }
          />
          <Route
            path="area-services/:areaSlug/:serviceId"
            element={
              <Suspense fallback={<AdminRouteFallback />}>
                <AdminAreaServiceEditor />
              </Suspense>
            }
          />
          <Route element={<RequireStaffOutlet />}>
          <Route
            path="dashboard"
            element={
              <Suspense fallback={<AdminRouteFallback />}>
                <Dashboard />
              </Suspense>
            }
          />
          <Route
            path="news"
            element={
              <Suspense fallback={<AdminRouteFallback />}>
                <AdminNews />
              </Suspense>
            }
          />
          <Route
            path="works"
            element={
              <Suspense fallback={<AdminRouteFallback />}>
                <AdminWorks />
              </Suspense>
            }
          />
          <Route
            path="events"
            element={
              <Suspense fallback={<AdminRouteFallback />}>
                <AdminEvents />
              </Suspense>
            }
          />
          <Route
            path="news/stats"
            element={
              <Suspense fallback={<AdminRouteFallback />}>
                <AdminNewsStats />
              </Suspense>
            }
          />
          <Route
            path="areas"
            element={
              <Suspense fallback={<AdminRouteFallback />}>
                <AdminAreaProfiles />
              </Suspense>
            }
          />
          <Route
            path="history"
            element={
              <Suspense fallback={<AdminRouteFallback />}>
                <AdminHistory />
              </Suspense>
            }
          />
          <Route
            path="citizen-attention"
            element={
              <Suspense fallback={<AdminRouteFallback />}>
                <AdminCitizenAttention />
              </Suspense>
            }
          />
          <Route
            path="citizen-inquiries"
            element={
              <Suspense fallback={<AdminRouteFallback />}>
                <AdminCitizenInquiries />
              </Suspense>
            }
          />
          <Route
            path="civic-reports"
            element={
              <Suspense fallback={<AdminRouteFallback />}>
                <AdminCivicReports />
              </Suspense>
            }
          />
          <Route
            path="civic-categories"
            element={
              <Suspense fallback={<AdminRouteFallback />}>
                <AdminCivicCategories />
              </Suspense>
            }
          />
          <Route
            path="civic-polls"
            element={
              <Suspense fallback={<AdminRouteFallback />}>
                <AdminCivicPolls />
              </Suspense>
            }
          />
          <Route
            path="services"
            element={
              <Suspense fallback={<AdminRouteFallback />}>
                <AdminServices />
              </Suspense>
            }
          />
          <Route
            path="tourism-places"
            element={
              <Suspense fallback={<AdminRouteFallback />}>
                <AdminTourismPlaces />
              </Suspense>
            }
          />
          <Route
            path="turismo/inicio"
            element={
              <Suspense fallback={<AdminRouteFallback />}>
                <AdminTourismHome />
              </Suspense>
            }
          />
          <Route
            path="oferta-academica"
            element={
              <Suspense fallback={<AdminRouteFallback />}>
                <AdminOfertaAcademica />
              </Suspense>
            }
          />
          <Route
            path="catalogo-gastronomico"
            element={
              <Suspense fallback={<AdminRouteFallback />}>
                <AdminGastronomicCatalog />
              </Suspense>
            }
          />
          <Route
            path="catalogo-hospedajes"
            element={
              <Suspense fallback={<AdminRouteFallback />}>
                <AdminLodgingCatalog />
              </Suspense>
            }
          />
          <Route
            path="fdc"
            element={
              <Suspense fallback={<AdminRouteFallback />}>
                <AdminFdc />
              </Suspense>
            }
          />
          <Route
            path="intendencia"
            element={
              <Suspense fallback={<AdminRouteFallback />}>
                <AdminIntendencia />
              </Suspense>
            }
          />
          <Route
            path="legislador-este"
            element={
              <Suspense fallback={<AdminRouteFallback />}>
                <AdminLegisladorEste />
              </Suspense>
            }
          />
          <Route
            path="concejo-deliberante"
            element={
              <Suspense fallback={<AdminRouteFallback />}>
                <AdminConcejoDeliberante />
              </Suspense>
            }
          />
          <Route
            path="fdc-solicitudes"
            element={
              <Suspense fallback={<AdminRouteFallback />}>
                <AdminFdcStallApplications />
              </Suspense>
            }
          />
          <Route
            path="fdc-consultas"
            element={
              <Suspense fallback={<AdminRouteFallback />}>
                <AdminFdcFaqInquiries />
              </Suspense>
            }
          />
          <Route
            path="news/create"
            element={
              <Suspense fallback={<AdminRouteFallback />}>
                <CreateNews />
              </Suspense>
            }
          />
          <Route
            path="news/edit/:id"
            element={
              <Suspense fallback={<AdminRouteFallback />}>
                <EditNews />
              </Suspense>
            }
          />
          <Route
            path="settings"
            element={
              <Suspense fallback={<AdminRouteFallback />}>
                <AdminSettingsLayout />
              </Suspense>
            }
          >
            <Route
              index
              element={
                <Suspense fallback={<AdminRouteFallback />}>
                  <AdminSettingsHome />
                </Suspense>
              }
            />
            <Route
              path="categories"
              element={
                <Suspense fallback={<AdminRouteFallback />}>
                  <AdminCategories />
                </Suspense>
              }
            />
            <Route
              path="home-banners"
              element={
                <Suspense fallback={<AdminRouteFallback />}>
                  <AdminSettingsHomeBanners />
                </Suspense>
              }
            />
            <Route
              path="home-map"
              element={
                <Suspense fallback={<AdminRouteFallback />}>
                  <AdminSettingsHomeMap />
                </Suspense>
              }
            />
            <Route
              path="home-emergency"
              element={
                <Suspense fallback={<AdminRouteFallback />}>
                  <AdminSettingsHomeEmergency />
                </Suspense>
              }
            />
            <Route
              path="home-live"
              element={
                <Suspense fallback={<AdminRouteFallback />}>
                  <AdminSettingsHomeLive />
                </Suspense>
              }
            />
            <Route
              path="home-neighborhoods"
              element={
                <Suspense fallback={<AdminRouteFallback />}>
                  <AdminSettingsNeighborhoods />
                </Suspense>
              }
            />
            <Route path="intendencia" element={<Navigate to="/admin/intendencia" replace />} />
            <Route
              path="legislador-este"
              element={<Navigate to="/admin/legislador-este" replace />}
            />
            <Route
              path="concejo-deliberante"
              element={<Navigate to="/admin/concejo-deliberante" replace />}
            />
            <Route
              path="oferta-academica"
              element={<Navigate to="/admin/oferta-academica" replace />}
            />
            <Route
              path="catalogo-gastronomico"
              element={<Navigate to="/admin/catalogo-gastronomico" replace />}
            />
            <Route
              path="catalogo-hospedajes"
              element={<Navigate to="/admin/catalogo-hospedajes" replace />}
            />
            <Route path="history" element={<Navigate to="/admin/history" replace />} />
            <Route element={<RequireAdminOutlet />}>
              <Route
                path="users"
                element={
                  <Suspense fallback={<AdminRouteFallback />}>
                    <AdminUsers />
                  </Suspense>
                }
              />
            </Route>
          </Route>
          </Route>
        </Route>
      </Route>

      <Route element={<MainLayout />}>
        <Route path="/" element={<Home />} />
        <Route
          path="/history"
          element={
            <Suspense fallback={<PublicRouteFallback />}>
              <History />
            </Suspense>
          }
        />
        <Route
          path="/turismo"
          element={
            <Suspense fallback={<PublicRouteFallback />}>
              <Turismo />
            </Suspense>
          }
        />
        <Route
          path="/turismo/atractivos/:slug"
          element={
            <Suspense fallback={<PublicRouteFallback />}>
              <TourismPlaceDetail />
            </Suspense>
          }
        />
        <Route path="/turismo/lugares/:slug" element={<LegacyTourismPlaceRedirect />} />
        <Route
          path="/turismo/gastronomia"
          element={
            <Suspense fallback={<PublicRouteFallback />}>
              <CatalogoGastronomico />
            </Suspense>
          }
        />
        <Route
          path="/turismo/hospedajes"
          element={
            <Suspense fallback={<PublicRouteFallback />}>
              <CatalogoHospedajes />
            </Suspense>
          }
        />
        <Route path="/history/lugares/:slug" element={<LegacyTourismPlaceRedirect />} />
        <Route path="/about" element={<Navigate to="/history" replace />} />
        <Route path="/services" element={<ServicesLayout />}>
          <Route index element={<Services />} />
          <Route path="categoria/:categorySlug" element={<ServicesCategoryPage />} />
        </Route>
        <Route path="/eventos" element={<Navigate to="/agenda" replace />} />
        <Route path="/eventos/:slug" element={<Navigate to="/agenda" replace />} />
        <Route
          path="/agenda"
          element={
            <Suspense fallback={<PublicRouteFallback />}>
              <Events />
            </Suspense>
          }
        />
        <Route
          path="/agenda/:slug"
          element={
            <Suspense fallback={<PublicRouteFallback />}>
              <EventDetail />
            </Suspense>
          }
        />
        <Route
          path="/gobierno/intendencia"
          element={
            <Suspense fallback={<PublicRouteFallback />}>
              <Intendencia />
            </Suspense>
          }
        />
        <Route
          path="/gobierno/legislador-este"
          element={
            <Suspense fallback={<PublicRouteFallback />}>
              <LegisladorEste />
            </Suspense>
          }
        />
        <Route
          path="/gobierno/concejo-deliberante"
          element={
            <Suspense fallback={<PublicRouteFallback />}>
              <ConcejoDeliberante />
            </Suspense>
          }
        />
        <Route
          path="/gobierno/oferta-academica"
          element={
            <Suspense fallback={<PublicRouteFallback />}>
              <OfertaAcademica />
            </Suspense>
          }
        />
        <Route path="/catalogo-gastronomico" element={<Navigate to="/turismo/gastronomia" replace />} />
        <Route path="/catalogo-hospedajes" element={<Navigate to="/turismo/hospedajes" replace />} />
        <Route path="/fiesta-del-caballo" element={<PublicFdcRoute />} />
        <Route
          path="/areas"
          element={
            <Suspense fallback={<PublicRouteFallback />}>
              <AreasIndex />
            </Suspense>
          }
        />
        <Route
          path="/areas/:slug/servicios/:serviceId"
          element={
            <Suspense fallback={<PublicRouteFallback />}>
              <AreaServiceDetail />
            </Suspense>
          }
        />
        <Route
          path="/areas/:slug/oficinas/:officeSlug"
          element={
            <Suspense fallback={<PublicRouteFallback />}>
              <AreaOfficeDetail />
            </Suspense>
          }
        />
        <Route
          path="/areas/:slug"
          element={
            <Suspense fallback={<PublicRouteFallback />}>
              <AreaDetail />
            </Suspense>
          }
        />
        <Route path="/atencion-ciudadano" element={<AtencionCiudadano />} />
        <Route
          path="/participa"
          element={
            <Suspense fallback={<PublicRouteFallback />}>
              <Participa />
            </Suspense>
          }
        />
        <Route path="/contact" element={<Navigate to="/atencion-ciudadano" replace />} />
        <Route
          path="/news"
          element={
            <Suspense fallback={<PublicRouteFallback />}>
              <NewsList />
            </Suspense>
          }
        />
        <Route
          path="/news/:id"
          element={
            <Suspense fallback={<PublicRouteFallback />}>
              <NewsDetail />
            </Suspense>
          }
        />
        <Route
          path="/obras"
          element={
            <Suspense fallback={<PublicRouteFallback />}>
              <WorksList />
            </Suspense>
          }
        />
        <Route
          path="/obras/:slug"
          element={
            <Suspense fallback={<PublicRouteFallback />}>
              <WorkDetail />
            </Suspense>
          }
        />
        <Route
          path="/mapa"
          element={
            <Suspense fallback={<PublicRouteFallback />}>
              <MapPage />
            </Suspense>
          }
        />
        <Route path="*" element={<NotFound />} />
      </Route>
    </Routes>
  )
}
