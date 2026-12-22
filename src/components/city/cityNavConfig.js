export const START_LINKS = [
  { to: '/', label: 'Inicio', end: true },
  {
    to: '/fiesta-del-caballo',
    label: 'FDC',
    ariaLabel: 'Fiesta del Caballo',
    preload: 'fdc',
    end: true,
  },
]

export const NEWS_LINK = { to: '/noticias', label: 'Noticias', preload: 'newsList' }

export const AREAS_LINK = { to: '/areas', label: 'Áreas', preload: 'areasIndex', end: true }

export const SERVICES_LINK = { to: '/services', label: 'Servicios' }

export const ATTENTION_LINK = {
  to: '/atencion-ciudadano',
  label: 'Atención',
  ariaLabel: 'Atención al ciudadano',
}

export const PARTICIPA_LINK = {
  to: '/participa',
  label: 'Participá',
  ariaLabel: 'Participación ciudadana',
  preload: 'participa',
}

export const OUR_CITY_LINKS = [
  { to: '/agenda', label: 'Eventos', preload: 'events' },
  {
    to: '/gobierno/oferta-academica',
    label: 'Oferta académica',
    preload: 'governmentOfertaAcademica',
    end: true,
  },
  { to: '/turismo', label: 'Turismo', preload: 'tourism' },
  { to: '/turismo/gastronomia', label: 'Gastronomía', preload: 'gastronomy' },
  { to: '/turismo/hospedajes', label: 'Hospedajes', preload: 'lodging' },
  { to: '/history', label: 'Historia', preload: 'history' },
]

export const GOVERNMENT_LINKS = [
  { to: '/gobierno/intendencia', label: 'Intendencia', preload: 'governmentIntendencia', end: true },
  {
    to: '/gobierno/concejo-deliberante',
    label: 'Concejo Deliberante',
    preload: 'governmentConcejoDeliberante',
    end: true,
  },
  {
    to: '/gobierno/legislador-este',
    label: 'Legislador por el Este',
    preload: 'governmentLegisladorEste',
    end: true,
  },
]

export function isDropdownLinkActive(pathname, links) {
  return links.some((item) =>
    item.end ? pathname === item.to : pathname === item.to || pathname.startsWith(`${item.to}/`),
  )
}

export const MI_TRANCAS_HREF = '/#tu-barrio'
