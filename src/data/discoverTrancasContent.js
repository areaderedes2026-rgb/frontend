export const DEFAULT_DISCOVER_TILES = [
  {
    id: 'patrimonio',
    title: 'Historia y patrimonio',
    subtitle: 'Monumentos, plazas y lugares que cuentan quiénes somos.',
    badge: 'Patrimonio',
    imageUrl: '',
    focal: '0.5,0.7',
    href: '/turismo#historia-patrimonio',
    kind: 'photo',
    span: 'hero',
    sortOrder: 10,
  },
  {
    id: 'paisajes',
    title: 'Paisajes y naturaleza',
    subtitle: 'Cerros, atardeceres y escapadas a pocos minutos.',
    badge: '',
    imageUrl: '/rio.jpeg',
    focal: '0.5,0.45',
    href: '/turismo#paisajes',
    kind: 'photo',
    span: 'wide',
    sortOrder: 20,
  },
  {
    id: 'gastronomia',
    title: 'Gastronomía',
    subtitle: 'Sabores del norte y productores locales.',
    badge: '',
    imageUrl: '',
    href: '/turismo/gastronomia',
    kind: 'icon',
    icon: 'fork',
    iconTone: 'sun',
    span: 'card',
    sortOrder: 30,
  },
  {
    id: 'hospedajes',
    title: 'Hospedajes',
    subtitle: 'Hoteles, cabañas y camping.',
    badge: '',
    imageUrl: '',
    href: '/turismo/hospedajes',
    kind: 'icon',
    icon: 'bed',
    iconTone: 'sky',
    span: 'card',
    sortOrder: 40,
  },
]

export const DEFAULT_TOURISM_GUIDE = {
  tiles: DEFAULT_DISCOVER_TILES,
  itineraries: [],
  practical: {
    howToArrive: {
      pending: true,
      text: '',
    },
    contact: {
      pending: true,
      name: 'Oficina de turismo',
      phone: '',
      email: '',
      whatsapp: '',
      hours: '',
    },
    useful: {
      pending: true,
      items: [],
    },
  },
  heroImageUrl: '/rio.jpeg',
}

export const GASTRONOMY_SERVICES = ['delivery', 'para llevar', 'terraza', 'menú del día', 'accesible']
export const LODGING_SERVICES = ['wifi', 'pileta', 'cochera', 'mascotas', 'desayuno', 'accesible']

export const ATTRACTION_CATEGORIES = [
  'Historia y patrimonio',
  'Paisajes y naturaleza',
  'Religioso',
  'Recreación',
]

export function mergeTourismGuide(remote) {
  const tiles = Array.isArray(remote?.tiles) && remote.tiles.length
    ? remote.tiles
    : DEFAULT_DISCOVER_TILES
  return {
    ...DEFAULT_TOURISM_GUIDE,
    ...remote,
    tiles: tiles.map((t, i) => ({
      ...DEFAULT_DISCOVER_TILES[i] || {},
      ...t,
      id: t.id || DEFAULT_DISCOVER_TILES[i]?.id || `tile-${i}`,
    })),
    itineraries: Array.isArray(remote?.itineraries) ? remote.itineraries : [],
    practical: {
      ...DEFAULT_TOURISM_GUIDE.practical,
      ...(remote?.practical || {}),
      howToArrive: {
        ...DEFAULT_TOURISM_GUIDE.practical.howToArrive,
        ...(remote?.practical?.howToArrive || {}),
      },
      contact: {
        ...DEFAULT_TOURISM_GUIDE.practical.contact,
        ...(remote?.practical?.contact || {}),
      },
      useful: {
        ...DEFAULT_TOURISM_GUIDE.practical.useful,
        ...(remote?.practical?.useful || {}),
      },
    },
  }
}
