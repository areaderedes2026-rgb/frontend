import { createElement, lazy, Suspense, useState } from 'react'
import { EventDetailSkeleton, EventsPageSkeleton } from '../components/events/EventSkeletons.jsx'
import { NewsDetailSkeleton, NewsListSkeleton } from '../components/news/NewsSkeletons.jsx'
import { Navigate, Route, Routes, useParams } from 'react-router-dom'
import { MainLayout } from '../components/layout/MainLayout.jsx'
import { Home } from '../pages/Home.jsx'
import { ServicesLayout } from '../pages/ServicesLayout.jsx'
import { Services } from '../pages/Services.jsx'
import { ServicesCategoryPage } from '../pages/ServicesCategoryPage.jsx'
const AtencionCiudadano = lazy(() =>
  import('../pages/AtencionCiudadano.jsx').then((m) => ({ default: m.AtencionCiudadano })),
)
import { NotFound } from '../pages/NotFound.jsx'
import { LegalPage } from '../pages/legal/LegalPage.jsx'
import { SiteMapPage } from '../pages/legal/SiteMapPage.jsx'
import { getLoadedPage, preloadPublicRoute, publicRouteLoaders } from './publicRoutePreload.js'
import { warmNewsOverview } from '../services/newsService.js'
import { useFdcPublic } from '../hooks/useFdcPublic.js'

// Entrada directa a Noticias: página y datos se piden junto con la app, sin esperar el primer render.
if (/^\/(noticias|news)\/?$/.test(window.location.pathname)) {
  void preloadPublicRoute('newsList')
  warmNewsOverview()
} else if (/^\/(noticias|news)\//.test(window.location.pathname)) {
  void preloadPublicRoute('newsDetail')
}

const AdminApp = lazy(() => import('./AdminApp.jsx'))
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

function LegacyEventRedirect() {
  const { slug = '' } = useParams()
  return <Navigate to={`/agenda/${encodeURIComponent(slug)}`} replace />
}

function LegacyNewsRedirect() {
  const { id = '' } = useParams()
  return <Navigate to={`/noticias/${encodeURIComponent(id)}`} replace />
}

/** Muestra la página directo si ya se descargó; si no, la espera con su esqueleto. */
function PreloadedPage({ name, page, fallback }) {
  const [loaded] = useState(() => getLoadedPage(name))
  if (loaded) return createElement(loaded)
  return <Suspense fallback={fallback}>{createElement(page)}</Suspense>
}

function PublicRouteFallback() {
  return (
    <div className="mx-auto max-w-5xl px-4 py-6 text-sm text-slate-600 sm:px-6">
      Cargando contenido...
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

function AdminFallback() {
  return (
    <div className="flex min-h-dvh items-center justify-center bg-slate-50 text-sm text-slate-600">
      Cargando panel...
    </div>
  )
}

export function AppRouter() {
  return (
    <Routes>
      <Route
        path="/admin/*"
        element={
          <Suspense fallback={<AdminFallback />}>
            <AdminApp />
          </Suspense>
        }
      />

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
        <Route path="/eventos/:slug" element={<LegacyEventRedirect />} />
        <Route
          path="/agenda"
          element={<PreloadedPage name="events" page={Events} fallback={<EventsPageSkeleton />} />}
        />
        <Route
          path="/agenda/:slug"
          element={<PreloadedPage name="eventDetail" page={EventDetail} fallback={<EventDetailSkeleton />} />}
        />
        <Route path="/gobierno" element={<Navigate to="/gobierno/intendencia" replace />} />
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
        <Route
          path="/atencion-ciudadano"
          element={
            <Suspense fallback={<PublicRouteFallback />}>
              <AtencionCiudadano />
            </Suspense>
          }
        />
        <Route
          path="/participa"
          element={
            <Suspense fallback={<PublicRouteFallback />}>
              <Participa />
            </Suspense>
          }
        />
        <Route path="/contact" element={<Navigate to="/atencion-ciudadano" replace />} />
        <Route path="/news" element={<Navigate to="/noticias" replace />} />
        <Route path="/news/:id" element={<LegacyNewsRedirect />} />
        <Route
          path="/noticias"
          element={<PreloadedPage name="newsList" page={NewsList} fallback={<NewsListSkeleton />} />}
        />
        <Route
          path="/noticias/:idSlug"
          element={<PreloadedPage name="newsDetail" page={NewsDetail} fallback={<NewsDetailSkeleton />} />}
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
        <Route path="/accesibilidad" element={<LegalPage slug="accesibilidad" />} />
        <Route path="/privacidad" element={<LegalPage slug="privacidad" />} />
        <Route path="/terminos" element={<LegalPage slug="terminos" />} />
        <Route path="/mapa-del-sitio" element={<SiteMapPage />} />
        <Route path="*" element={<NotFound />} />
      </Route>
    </Routes>
  )
}
