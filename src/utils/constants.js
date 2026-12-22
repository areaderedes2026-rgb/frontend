export const APP_NAME = 'Municipalidad de Trancas'

export const ROUTES = {
  home: '/',
  about: '/history',
  history: '/history',
  turismo: '/turismo',
  tourismPlaceDetail: (slug) => `/turismo/atractivos/${slug}`,
  turismoGastronomia: '/turismo/gastronomia',
  turismoHospedajes: '/turismo/hospedajes',
  services: '/services',
  serviceCategory: (slug) => `/services/categoria/${slug}`,
  events: '/agenda',
  eventDetail: (slug) => `/agenda/${encodeURIComponent(slug)}`,
  government: '/gobierno/intendencia',
  governmentIntendencia: '/gobierno/intendencia',
  legisladorEste: '/gobierno/legislador-este',
  concejoDeliberante: '/gobierno/concejo-deliberante',
  ofertaAcademica: '/gobierno/oferta-academica',
  catalogoGastronomico: '/turismo/gastronomia',
  catalogoHospedajes: '/turismo/hospedajes',
  fiestaDelCaballo: '/fiesta-del-caballo',
  /** Link directo a la preinscripción de puestos (ancla en la página del festival). */
  fiestaDelCaballoPreinscripcion: '/fiesta-del-caballo#solicitud-puestos',
  areas: '/areas',
  area: (slug) => `/areas/${slug}`,
  areaServiceDetail: (areaSlug, serviceId) =>
    `/areas/${areaSlug}/servicios/${serviceId}`,
  /** Atención al ciudadano (consultas y contacto). */
  atencionCiudadano: '/atencion-ciudadano',
  participa: '/participa',
  adminCivicReports: '/admin/civic-reports',
  adminCivicCategories: '/admin/civic-categories',
  adminCivicPolls: '/admin/civic-polls',
  /** Redirige a `atencionCiudadano` en el router. */
  contact: '/contact',
  news: '/noticias',
  newsDetail: (id, slug) => (slug ? `/noticias/${id}-${slug}` : `/noticias/${id}`),
  map: '/mapa',
  works: '/obras',
  workDetail: (slug) => `/obras/${slug}`,
  adminWorks: '/admin/works',
  adminLogin: '/admin/login',
  adminDashboard: '/admin/dashboard',
  adminNews: '/admin/news',
  adminEvents: '/admin/events',
  adminNewsStats: '/admin/news/stats',
  adminNewsStories: '/admin/news/stories',
  adminNewsCategories: '/admin/news/categories',
  adminNewsSettings: '/admin/news/settings',
  adminAreas: '/admin/areas',
  adminHistory: '/admin/history',
  adminCitizenAttention: '/admin/citizen-attention',
  adminCitizenInquiries: '/admin/citizen-inquiries',
  adminServices: '/admin/services',
  adminTourismPlaces: '/admin/tourism-places',
  adminTourismHome: '/admin/turismo/inicio',
  adminOfertaAcademica: '/admin/oferta-academica',
  adminCatalogoGastronomico: '/admin/catalogo-gastronomico',
  adminCatalogoHospedajes: '/admin/catalogo-hospedajes',
  adminFdc: '/admin/fdc',
  adminFdcSolicitudes: '/admin/fdc-solicitudes',
  adminFdcConsultas: '/admin/fdc-consultas',
  adminNewsCreate: '/admin/news/create',
  adminNewsEdit: (id) => `/admin/news/edit/${id}`,
  adminUsers: '/admin/settings/users',
  adminSettings: '/admin/settings',
  adminBarrios: '/admin/barrios',
  adminSettingsCategories: '/admin/settings/categories',
  adminSettingsHomeBanners: '/admin/settings/home-banners',
  adminSettingsHomeMap: '/admin/settings/home-map',
  adminSettingsHomeEmergency: '/admin/settings/home-emergency',
  adminSettingsHomeLive: '/admin/settings/home-live',
  adminSettingsNeighborhoods: '/admin/barrios',
  adminIntendencia: '/admin/intendencia',
  adminLegisladorEste: '/admin/legislador-este',
  adminConcejoDeliberante: '/admin/concejo-deliberante',
  /** @deprecated Usar adminIntendencia — se mantiene por compatibilidad. */
  adminSettingsIntendencia: '/admin/intendencia',
  /** @deprecated Usar adminLegisladorEste */
  adminSettingsLegisladorEste: '/admin/legislador-este',
  /** @deprecated Usar adminConcejoDeliberante */
  adminSettingsConcejoDeliberante: '/admin/concejo-deliberante',
  adminMyAreaServices: '/admin/my-area-services',
  adminAreaServiceEditor: (areaSlug, serviceId) =>
    `/admin/area-services/${areaSlug}/${serviceId}`,
}

export const SOCIAL_LINKS = {
  instagram: 'https://www.instagram.com/municipalidaddetrancas/',
  facebook: 'https://www.facebook.com/profile.php?id=100050317032987',
  youtube: 'https://www.youtube.com/@canal6municipal-trancas888',
}

/** WhatsApp institucional (+54 9 3816 396406). */
export const MUNICIPAL_WHATSAPP = {
  phone: '5493816396406',
  display: '+54 9 3816 396406',
}
