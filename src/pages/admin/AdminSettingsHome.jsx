import { Link } from 'react-router-dom'
import { AdminPageShell } from '../../components/admin/AdminPageShell.jsx'
import { useAuth } from '../../hooks/useAuth.js'
import { preloadAdminRoute } from '../../routes/adminRoutePreload.js'
import { ROUTES } from '../../utils/constants.js'

export function AdminSettingsHome() {
  const { user } = useAuth()
  const isAdmin = user?.role === 'admin'

  return (
    <AdminPageShell
      showBackLink={false}
      eyebrow="Administración"
      title="Configuración"
      subtitle="Gestioná módulos globales del sitio: categorías de noticias y usuarios del panel."
      maxWidthClass="max-w-5xl"
      variant="plain"
    >
      <div className="grid gap-4 sm:grid-cols-2">
        <Link
          to={ROUTES.adminSettingsHomeBanners}
          onMouseEnter={() => preloadAdminRoute('settingsHomeBanners')}
          onFocus={() => preloadAdminRoute('settingsHomeBanners')}
          className="group admin-fade-up rounded-2xl border border-slate-200/80 bg-white p-6 shadow-sm transition duration-300 hover:-translate-y-0.5 hover:border-sky-200/80 hover:shadow-md"
        >
          <p className="text-xs font-bold uppercase tracking-wide text-sky-700">
            Inicio
          </p>
          <p className="mt-2 text-lg font-semibold text-slate-900">Banners principales</p>
          <p className="mt-2 text-sm leading-relaxed text-slate-600">
            Foto de fondo del nuevo hero. Los textos, el asistente y el panel en vivo se editan en «Inicio en vivo».
          </p>
          <span className="mt-4 inline-flex items-center gap-1 text-sm font-semibold text-sky-800 group-hover:text-sky-950">
            Abrir módulo <span aria-hidden>→</span>
          </span>
        </Link>
        <Link
          to={ROUTES.adminSettingsCategories}
          className="group admin-fade-up rounded-2xl border border-slate-200/80 bg-white p-6 shadow-sm transition duration-300 hover:-translate-y-0.5 hover:border-sky-200/80 hover:shadow-md"
        >
          <p className="text-xs font-bold uppercase tracking-wide text-sky-700">
            Noticias
          </p>
          <p className="mt-2 text-lg font-semibold text-slate-900">Categorías</p>
          <p className="mt-2 text-sm leading-relaxed text-slate-600">
            Creá, ordená y editá las categorías que aparecen en el portal y al publicar
            noticias.
          </p>
          <span className="mt-4 inline-flex items-center gap-1 text-sm font-semibold text-sky-800 group-hover:text-sky-950">
            Abrir módulo <span aria-hidden>→</span>
          </span>
        </Link>
        <Link
          to={ROUTES.adminSettingsHomeMap}
          className="group admin-fade-up rounded-2xl border border-slate-200/80 bg-white p-6 shadow-sm transition duration-300 hover:-translate-y-0.5 hover:border-sky-200/80 hover:shadow-md"
        >
          <p className="text-xs font-bold uppercase tracking-wide text-sky-700">
            Inicio
          </p>
          <p className="mt-2 text-lg font-semibold text-slate-900">Mapa interactivo</p>
          <p className="mt-2 text-sm leading-relaxed text-slate-600">
            Definí centro, zoom y puntos clave del mapa de Trancas en la portada.
          </p>
          <span className="mt-4 inline-flex items-center gap-1 text-sm font-semibold text-sky-800 group-hover:text-sky-950">
            Abrir módulo <span aria-hidden>→</span>
          </span>
        </Link>
        <Link
          to={ROUTES.adminSettingsHomeLive}
          onMouseEnter={() => preloadAdminRoute('settingsHomeLive')}
          onFocus={() => preloadAdminRoute('settingsHomeLive')}
          className="group admin-fade-up rounded-2xl border border-slate-200/80 bg-white p-6 shadow-sm transition duration-300 hover:-translate-y-0.5 hover:border-sky-200/80 hover:shadow-md"
        >
          <p className="text-xs font-bold uppercase tracking-wide text-sky-700">
            Inicio
          </p>
          <p className="mt-2 text-lg font-semibold text-slate-900">Inicio en vivo</p>
          <p className="mt-2 text-sm leading-relaxed text-slate-600">
            Titular, chips del asistente, farmacia de turno, recolección y radio municipal.
          </p>
          <span className="mt-4 inline-flex items-center gap-1 text-sm font-semibold text-sky-800 group-hover:text-sky-950">
            Abrir módulo <span aria-hidden>→</span>
          </span>
        </Link>
        <Link
          to={ROUTES.adminSettingsNeighborhoods}
          onMouseEnter={() => preloadAdminRoute('settingsNeighborhoods')}
          onFocus={() => preloadAdminRoute('settingsNeighborhoods')}
          className="group admin-fade-up rounded-2xl border border-slate-200/80 bg-white p-6 shadow-sm transition duration-300 hover:-translate-y-0.5 hover:border-sky-200/80 hover:shadow-md"
        >
          <p className="text-xs font-bold uppercase tracking-wide text-sky-700">
            Inicio
          </p>
          <p className="mt-2 text-lg font-semibold text-slate-900">Barrios y obras</p>
          <p className="mt-2 text-sm leading-relaxed text-slate-600">
            Barrios de Mi Trancas, recolección, avisos de corte y obras vinculadas.
          </p>
          <span className="mt-4 inline-flex items-center gap-1 text-sm font-semibold text-sky-800 group-hover:text-sky-950">
            Abrir módulo <span aria-hidden>→</span>
          </span>
        </Link>
        <Link
          to={ROUTES.adminSettingsHomeEmergency}
          onMouseEnter={() => preloadAdminRoute('settingsHomeEmergency')}
          onFocus={() => preloadAdminRoute('settingsHomeEmergency')}
          className="group admin-fade-up rounded-2xl border border-slate-200/80 bg-white p-6 shadow-sm transition duration-300 hover:-translate-y-0.5 hover:border-sky-200/80 hover:shadow-md"
        >
          <p className="text-xs font-bold uppercase tracking-wide text-sky-700">
            Inicio
          </p>
          <p className="mt-2 text-lg font-semibold text-slate-900">Números de emergencia</p>
          <p className="mt-2 text-sm leading-relaxed text-slate-600">
            Imagen de fondo, overlay, textos y contactos prioritarios del inicio.
          </p>
          <span className="mt-4 inline-flex items-center gap-1 text-sm font-semibold text-sky-800 group-hover:text-sky-950">
            Abrir módulo <span aria-hidden>→</span>
          </span>
        </Link>
        {isAdmin ? (
          <Link
            to={ROUTES.adminUsers}
            className="group admin-fade-up rounded-2xl border border-slate-200/80 bg-white p-6 shadow-sm transition duration-300 hover:-translate-y-0.5 hover:border-sky-200/80 hover:shadow-md"
          >
            <p className="text-xs font-bold uppercase tracking-wide text-sky-700">
              Acceso
            </p>
            <p className="mt-2 text-lg font-semibold text-slate-900">Usuarios</p>
            <p className="mt-2 text-sm leading-relaxed text-slate-600">
              Administrá altas, edición de roles y estado de las cuentas del panel.
            </p>
            <span className="mt-4 inline-flex items-center gap-1 text-sm font-semibold text-sky-800 group-hover:text-sky-950">
              Abrir módulo <span aria-hidden>→</span>
            </span>
          </Link>
        ) : null}
      </div>
    </AdminPageShell>
  )
}
