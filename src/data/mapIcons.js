/** Dibujos de las capas (24×24, solo trazo). Los usan los marcadores, las listas y el panel. */
export const MAP_ICONS = [
  ['home', 'Edificio', 'M4.5 11 12 4.5 19.5 11v8h-5v-5H9.5v5h-5v-8Z'],
  ['heart', 'Salud', 'M12 19s-7-4.4-7-9.1A3.9 3.9 0 0 1 12 7.2 3.9 3.9 0 0 1 19 10c0 4.6-7 9-7 9Z'],
  ['cross', 'Farmacia', 'M9.5 4.5h5v5h5v5h-5v5h-5v-5h-5v-5h5v-5Z'],
  ['school', 'Educación', 'M4 19V9l8-5 8 5v10H4Zm4-3h3v3H8v-3Zm5 0h3v3h-3v-3Z'],
  ['sport', 'Deporte', 'M12 3.5a8.5 8.5 0 1 0 0 17 8.5 8.5 0 0 0 0-17ZM8 12h8M12 8v8'],
  ['star', 'Paseos', 'M12 3.8 14.2 9l5.6.5-4.3 3.7 1.3 5.5L12 16.2 7.2 18.7l1.3-5.5L4.2 9.5 9.8 9 12 3.8Z'],
  ['tree', 'Espacio verde', 'M12 20v-6M12 3.5 6.5 10H9l-3.5 4.5h13L15 10h2.5L12 3.5Z'],
  ['food', 'Comida', 'M7 4v16M4.5 4v4.5a2.5 2.5 0 0 0 5 0V4M16.5 20v-6M16.5 14c-2.2 0-2.7-10 0-10v10Z'],
  ['bed', 'Alojamiento', 'M4 19V6M4 15h16v4M20 15v-2.5A3.5 3.5 0 0 0 16.5 9H10v6M7 11.5h.01'],
  ['cart', 'Comercio', 'M4 5h2.2l2 9.5h8.6L19 8H7M9.5 19h.01M16 19h.01'],
  ['bus', 'Transporte', 'M6 5h12v11.5H6V5ZM6 11h12M8.5 16.5V19M15.5 16.5V19M9 13.7h.01M15 13.7h.01'],
  ['church', 'Templo', 'M12 3v4M10.2 5h3.6M12 7l7 4v9H5v-9l7-4ZM9.5 20v-4.5h5V20'],
  ['shield', 'Seguridad', 'M12 3 5 6v6c0 5 3.5 8.5 7 10 3.5-1.5 7-5 7-10V6l-7-3Z'],
  ['radio', 'Comunicación', 'M12 13v7M9.3 14.7a4 4 0 1 1 5.4 0M6.6 17.4a8 8 0 1 1 10.8 0M12 11.8h.01'],
  ['cone', 'Obras', 'M12 4 6.5 19h11L12 4ZM8.4 14h7.2M4 19h16'],
].map(([value, label, path]) => ({ value, label, path }))

const PATHS = new Map(MAP_ICONS.map((icon) => [icon.value, icon.path]))

export const mapIconPath = (icon) => PATHS.get(icon) || PATHS.get('home')

/** Colores sobre los que el dibujo blanco se distingue bien. */
export const MAP_COLORS = [
  ['#0B1220', 'Azul noche'],
  ['#1E3A5F', 'Azul oscuro'],
  ['#2F8FE0', 'Celeste'],
  ['#0E8A8A', 'Turquesa'],
  ['#2F8B57', 'Verde'],
  ['#7A8B1F', 'Oliva'],
  ['#F2B33D', 'Amarillo'],
  ['#E07A2F', 'Naranja'],
  ['#E23D3D', 'Rojo'],
  ['#C2447A', 'Rosa'],
  ['#6A5AE0', 'Violeta'],
  ['#8A5A3C', 'Marrón'],
]
