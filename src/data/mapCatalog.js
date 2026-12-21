export const MAP_TILES = {
  url: 'https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png',
  attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
  maxZoom: 19,
}

export const MAP_CENTER = { lat: -26.2312, lng: -65.2818 }
export const MAP_ZOOM = 14

export const MAP_CATEGORIES = [
  { slug: 'municipio', name: 'Municipio', icon: 'home', color: '#0B1220', soft: '#EEF0EA', sortOrder: 10 },
  { slug: 'salud', name: 'Salud', icon: 'heart', color: '#E23D3D', soft: '#FDECEC', sortOrder: 20 },
  { slug: 'educacion', name: 'Educación', icon: 'school', color: '#2F8FE0', soft: '#E8F3FC', sortOrder: 30 },
  { slug: 'deportes', name: 'Deportes', icon: 'sport', color: '#2F8B57', soft: '#E7F5EE', sortOrder: 40 },
  { slug: 'turismo', name: 'Turismo', icon: 'star', color: '#F2B33D', soft: '#FBF3DE', sortOrder: 50 },
  { slug: 'gastronomia', name: 'Gastronomía', icon: 'star', color: '#E07A2F', soft: '#FDF2DC', sortOrder: 55 },
  { slug: 'hospedajes', name: 'Hospedajes', icon: 'home', color: '#2F8FE0', soft: '#E8F3FC', sortOrder: 56 },
  { slug: 'templos', name: 'Templos', icon: 'church', color: '#6A5AE0', soft: '#ECE9FD', sortOrder: 60 },
  { slug: 'seguridad', name: 'Seguridad', icon: 'shield', color: '#1E3A5F', soft: '#E6EEF5', sortOrder: 70 },
]

const weekdayHours = (open, close) => ({ days: [1, 2, 3, 4, 5], open, close })

/** Lugares semilla (aprox. urbanas). Se fusionan con los puntos ya cargados en home_map. */
export const MAP_PLACES_SEED = [
  { slug: 'municipalidad-de-trancas', name: 'Municipalidad de Trancas', category: 'municipio', lat: -26.2312, lng: -65.2818, address: 'Centro, Trancas', description: 'Atención al público municipal.', hours: weekdayHours('08:00', '13:00'), phone: '', sortOrder: 10 },
  { slug: 'concejo-deliberante', name: 'Concejo Deliberante', category: 'municipio', lat: -26.2316, lng: -65.2824, address: 'Centro, Trancas', description: 'Órgano legislativo local.', hours: weekdayHours('08:00', '13:00'), sortOrder: 20 },
  { slug: 'terminal-de-omnibus', name: 'Terminal de ómnibus', category: 'municipio', lat: -26.2279, lng: -65.2794, address: 'Acceso principal, Trancas', description: 'Terminal de transporte interurbano.', sortOrder: 30 },
  { slug: 'registro-civil', name: 'Registro Civil', category: 'municipio', lat: -26.231, lng: -65.2808, address: 'Centro, Trancas', description: 'Partidas y trámites de identidad.', hours: weekdayHours('08:00', '13:00'), sortOrder: 40 },
  { slug: 'hospital-de-trancas', name: 'Hospital de Trancas', category: 'salud', lat: -26.2334, lng: -65.2861, address: 'Zona centro, Trancas', description: 'Atención de salud pública.', hours: { days: [0, 1, 2, 3, 4, 5, 6], open: '00:00', close: '23:59' }, sortOrder: 50 },
  { slug: 'caps-centro', name: 'CAPS Centro', category: 'salud', lat: -26.2301, lng: -65.2835, address: 'Centro, Trancas', description: 'Atención primaria de la salud.', hours: weekdayHours('08:00', '14:00'), sortOrder: 60 },
  { slug: 'same-trancas', name: 'Base de emergencias médicas', category: 'salud', lat: -26.2328, lng: -65.2842, address: 'Trancas', description: 'Emergencias médicas 107.', sortOrder: 70 },
  { slug: 'escuela-normal', name: 'Escuela Normal', category: 'educacion', lat: -26.2294, lng: -65.2811, address: 'Centro, Trancas', description: 'Establecimiento educativo.', hours: weekdayHours('07:30', '12:30'), sortOrder: 80 },
  { slug: 'escuela-tecnica', name: 'Escuela Técnica', category: 'educacion', lat: -26.2286, lng: -65.2848, address: 'Trancas', description: 'Educación técnica secundaria.', hours: weekdayHours('07:30', '12:30'), sortOrder: 90 },
  { slug: 'escuela-primaria-centro', name: 'Escuela primaria Centro', category: 'educacion', lat: -26.2322, lng: -65.2801, address: 'Centro, Trancas', hours: weekdayHours('07:45', '12:15'), sortOrder: 100 },
  { slug: 'jardin-de-infantes', name: 'Jardín de infantes', category: 'educacion', lat: -26.2306, lng: -65.2789, address: 'Centro, Trancas', hours: weekdayHours('08:00', '12:00'), sortOrder: 110 },
  { slug: 'biblioteca-popular', name: 'Biblioteca popular', category: 'educacion', lat: -26.2318, lng: -65.2829, address: 'Centro, Trancas', hours: weekdayHours('08:00', '13:00'), sortOrder: 120 },
  { slug: 'epet', name: 'EPET', category: 'educacion', lat: -26.2272, lng: -65.2822, address: 'Trancas', hours: weekdayHours('07:30', '12:30'), sortOrder: 130 },
  { slug: 'escuela-alto-el-milagro', name: 'Escuela Alto El Milagro', category: 'educacion', lat: -26.2218, lng: -65.2742, address: 'Alto El Milagro', hours: weekdayHours('07:45', '12:15'), sortOrder: 140 },
  { slug: 'complejo-deportivo', name: 'Complejo Deportivo', category: 'deportes', lat: -26.2254, lng: -65.2776, address: 'Complejo Deportivo, Trancas', description: 'Canchas, tinglado y actividades deportivas.', sortOrder: 150 },
  { slug: 'club-atletico-trancas', name: 'Club Atlético Trancas', category: 'deportes', lat: -26.2342, lng: -65.2833, address: 'Trancas', sortOrder: 160 },
  { slug: 'club-villa-vieja', name: 'Club Villa Vieja', category: 'deportes', lat: -26.2374, lng: -65.2891, address: 'Villa Vieja', sortOrder: 170 },
  { slug: 'cancha-municipal', name: 'Cancha municipal', category: 'deportes', lat: -26.2261, lng: -65.2806, address: 'Trancas', sortOrder: 180 },
  { slug: 'pileta-municipal', name: 'Pileta municipal', category: 'deportes', lat: -26.2248, lng: -65.2788, address: 'Complejo Deportivo', sortOrder: 190 },
  { slug: 'camping-el-boyero', name: 'Camping El Boyero', category: 'turismo', lat: -26.2185, lng: -65.2904, address: 'Camping El Boyero, Trancas', description: 'Camping y espacio recreativo.', sortOrder: 200 },
  { slug: 'plaza-principal', name: 'Plaza principal', category: 'turismo', lat: -26.2314, lng: -65.2815, address: 'Centro, Trancas', sortOrder: 210 },
  { slug: 'costanera-del-rio', name: 'Costanera del río', category: 'turismo', lat: -26.2368, lng: -65.2755, address: 'Río, Trancas', sortOrder: 220 },
  { slug: 'mirador-trancas', name: 'Mirador', category: 'turismo', lat: -26.222, lng: -65.288, address: 'Trancas', sortOrder: 230 },
  { slug: 'oficina-de-turismo', name: 'Oficina de turismo', category: 'turismo', lat: -26.2308, lng: -65.2812, address: 'Centro, Trancas', hours: weekdayHours('08:00', '13:00'), sortOrder: 240 },
  { slug: 'casa-de-la-cultura', name: 'Casa de la Cultura', category: 'turismo', lat: -26.232, lng: -65.282, address: 'Centro, Trancas', hours: weekdayHours('08:00', '13:00'), sortOrder: 250 },
  { slug: 'parroquia-san-joaquin', name: 'Parroquia San Joaquín', category: 'templos', lat: -26.2315, lng: -65.2804, address: 'Centro, Trancas', sortOrder: 260 },
  { slug: 'capilla-villa-vieja', name: 'Capilla Villa Vieja', category: 'templos', lat: -26.237, lng: -65.2884, address: 'Villa Vieja', sortOrder: 270 },
  { slug: 'capilla-alto-el-milagro', name: 'Capilla Alto El Milagro', category: 'templos', lat: -26.2212, lng: -65.2736, address: 'Alto El Milagro', sortOrder: 280 },
  { slug: 'comisaria-trancas', name: 'Comisaría de Trancas', category: 'seguridad', lat: -26.2298, lng: -65.2838, address: 'Trancas', description: 'Emergencias policiales 911.', sortOrder: 290 },
  { slug: 'bomberos-voluntarios', name: 'Bomberos Voluntarios', category: 'seguridad', lat: -26.2288, lng: -65.2798, address: 'Trancas', description: 'Emergencias 100.', sortOrder: 300 },
  { slug: 'defensa-civil', name: 'Defensa Civil', category: 'seguridad', lat: -26.2304, lng: -65.2846, address: 'Trancas', description: 'Contingencias 103.', sortOrder: 310 },
  { slug: 'juzgado-de-paz', name: 'Juzgado de Paz', category: 'municipio', lat: -26.2324, lng: -65.281, address: 'Centro, Trancas', hours: weekdayHours('08:00', '13:00'), sortOrder: 320 },
  { slug: 'correo-argentino', name: 'Correo Argentino', category: 'municipio', lat: -26.2302, lng: -65.2819, address: 'Centro, Trancas', hours: weekdayHours('08:00', '13:00'), sortOrder: 330 },
]

export function guessPlaceCategory(title = '', subtitle = '') {
  const t = `${title} ${subtitle}`
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
  if (/hospital|salud|caps|same|clinica|samco/.test(t)) return 'salud'
  if (/escuela|colegio|jardin|epet|biblioteca|educaci/.test(t)) return 'educacion'
  if (/club|cancha|complejo|deporte|pileta|padel/.test(t)) return 'deportes'
  if (/camping|boyero|plaza|rio|turismo|mirador|cultura/.test(t)) return 'turismo'
  if (/iglesia|parroquia|capilla|templo/.test(t)) return 'templos'
  if (/policia|comisaria|bombero|defensa civil/.test(t)) return 'seguridad'
  return 'municipio'
}

export function directionsUrl(lat, lng) {
  return `https://www.google.com/maps/dir/?api=1&destination=${lat},${lng}`
}
