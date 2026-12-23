/** Colores de cada tipo de lugar sobre el fondo oscuro del radar. */
const TONES = {
  salud: '#ff8a8a',
  educacion: '#7cc0f8',
  deportes: '#62d49d',
  turismo: '#f5c25c',
  gastronomia: '#f7a56e',
  hospedajes: '#9ed0fa',
  templos: '#b7abff',
  seguridad: '#a9c1d9',
}
export const placeTone = (slug) => TONES[slug] || '#dfe7ee'
