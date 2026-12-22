/**
 * Páginas fijas indexadas en el buscador (sin depender de la API).
 * `hints`: palabras clave en minúsculas para coincidencias flexibles.
 */
export const SITE_SEARCH_STATIC_ENTRIES = [
  { path: '/', title: 'Inicio', hints: ['inicio', 'home', 'principal', 'portada', 'municipalidad'] },
  { path: '/noticias', title: 'Noticias', hints: ['noticias', 'novedades', 'actualidad', 'prensa'] },
  { path: '/services', title: 'Servicios municipales', hints: ['servicios', 'tramites', 'trámites', 'gestiones'] },
  { path: '/agenda', title: 'Eventos y agenda', hints: ['eventos', 'agenda', 'actividades', 'calendario'] },
  { path: '/history', title: 'Historia y patrimonio', hints: ['historia', 'patrimonio', 'cultura', 'memoria'] },
  { path: '/turismo', title: 'Turismo', hints: ['turismo', 'puntos turisticos', 'lugares', 'destinos', 'visitar'] },
  { path: '/areas', title: 'Áreas municipales', hints: ['areas', 'áreas', 'secretarías', 'dependencias'] },
  { path: '/atencion-ciudadano', title: 'Atención al ciudadano', hints: ['atención', 'atencion', 'consultas', 'contacto', 'ciudadano'] },
  {
    path: '/participa?reporte=1',
    title: 'Hacer un reporte',
    hints: ['bache', 'baches', 'luz', 'luminaria', 'luminarias', 'alumbrado', 'basura', 'residuos', 'arbol', 'arbolado', 'reclamo', 'reporte', 'cloaca', 'senal', 'participa', 'participación'],
  },
  { path: '/participa#segui-reporte', title: 'Seguí tu reporte', hints: ['seguimiento', 'numero de reporte', 'n de reporte'] },
  { path: '/participa', title: 'Participá', hints: ['encuesta', 'encuestas', 'voto', 'participacion'] },
  { path: '/gobierno/intendencia', title: 'Intendencia', hints: ['intendencia', 'intendente', 'intendenta', 'gobierno'] },
  { path: '/gobierno/legislador-este', title: 'Legislador por el Este', hints: ['legislador', 'este', 'diputado'] },
  { path: '/gobierno/concejo-deliberante', title: 'Concejo Deliberante', hints: ['concejo', 'deliberante', 'concejales'] },
  { path: '/fiesta-del-caballo', title: 'Fiesta del Caballo', hints: ['fiesta', 'caballo', 'fdc', 'puestos', 'preinscripcion', 'preinscripción', 'faq', 'consultas'] },
  { path: '/gobierno/oferta-academica', title: 'Oferta académica', hints: ['oferta', 'academica', 'académica', 'educación', 'escuelas'] },
  { path: '/turismo/gastronomia', title: 'Gastronomía', hints: ['gastronomia', 'gastronómico', 'bares', 'cafeterias', 'cafeterías', 'restaurantes', 'comida', 'catalogo'] },
  { path: '/turismo/hospedajes', title: 'Hospedajes', hints: ['hospedaje', 'hospedajes', 'hoteles', 'cabañas', 'hostels', 'alojamiento', 'dormir'] },
  { path: '/obras', title: 'Obras en marcha', hints: ['obras', 'obra publica', 'pavimento'] },
  { path: '/mapa', title: 'Mapa de Trancas', hints: ['mapa', 'lugares', 'como llegar'] },
  { path: '/accesibilidad', title: 'Accesibilidad', hints: ['accesibilidad', 'a11y'] },
  { path: '/privacidad', title: 'Privacidad', hints: ['privacidad', 'datos', 'cookies'] },
  { path: '/terminos', title: 'Términos de uso', hints: ['terminos', 'condiciones'] },
  { path: '/mapa-del-sitio', title: 'Mapa del sitio', hints: ['mapa del sitio', 'indice'] },
]

export function filterStaticSiteSearch(query, { includeFdc = false } = {}) {
  const ql = String(query || '')
    .trim()
    .toLowerCase()
  if (ql.length < 2) return []
  return SITE_SEARCH_STATIC_ENTRIES.filter((entry) => {
    if (!includeFdc && entry.path === '/fiesta-del-caballo') return false
    if (entry.title.toLowerCase().includes(ql)) return true
    return (entry.hints || []).some((h) => h.includes(ql) || ql.includes(h))
  }).map((entry) => ({
    kind: 'page',
    id: entry.path,
    title: entry.title,
    subtitle: 'Sitio municipal',
    path: entry.path,
  }))
}
