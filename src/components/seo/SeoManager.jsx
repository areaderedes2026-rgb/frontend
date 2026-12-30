import { useEffect, useMemo } from 'react'
import { useLocation } from 'react-router-dom'
import { useFdcPublic } from '../../hooks/useFdcPublic.js'
import { MUNICIPAL_WHATSAPP, SOCIAL_LINKS } from '../../utils/constants.js'

const DEFAULT_TITLE = 'Municipalidad de Trancas'
const DEFAULT_DESCRIPTION =
  'Portal oficial de la Municipalidad de Trancas: noticias, servicios, areas municipales, eventos y atencion al ciudadano.'

function ensureMetaByName(name) {
  let node = document.head.querySelector(`meta[name="${name}"]`)
  if (!node) {
    node = document.createElement('meta')
    node.setAttribute('name', name)
    document.head.appendChild(node)
  }
  return node
}

function ensureMetaByProperty(property) {
  let node = document.head.querySelector(`meta[property="${property}"]`)
  if (!node) {
    node = document.createElement('meta')
    node.setAttribute('property', property)
    document.head.appendChild(node)
  }
  return node
}

function ensureCanonical() {
  let node = document.head.querySelector('link[rel="canonical"]')
  if (!node) {
    node = document.createElement('link')
    node.setAttribute('rel', 'canonical')
    document.head.appendChild(node)
  }
  return node
}

function routeSeo(pathname, { fdcPublic = false } = {}) {
  if (pathname === '/') {
    return {
      title: 'Municipalidad de Trancas | Portal Oficial',
      description:
        'Sitio oficial de la Municipalidad de Trancas. Informate sobre tramites, noticias, eventos y servicios municipales.',
    }
  }
  if (pathname.startsWith('/areas/')) {
    if (pathname.includes('/servicios/')) {
      return {
        title: 'Servicio del area | Municipalidad de Trancas',
        description:
          'Informacion detallada de un servicio o prestacion del area municipal.',
      }
    }
    if (pathname.includes('/oficinas/')) {
      return {
        title: 'Oficina del area | Municipalidad de Trancas',
        description:
          'Descripcion y actividades de una oficina interna del area municipal.',
      }
    }
    return {
      title: 'Detalle de area | Municipalidad de Trancas',
      description:
        'Conoce la informacion institucional del area municipal: autoridades, servicios y canales de contacto.',
    }
  }
  if (pathname === '/areas') {
    return {
      title: 'Areas municipales | Municipalidad de Trancas',
      description:
        'Directorio de areas de la Municipalidad de Trancas con informacion de funciones, programas y contacto.',
    }
  }
  if (pathname === '/eventos') {
    return {
      title: 'Eventos en Trancas | Municipalidad de Trancas',
      description:
        'Agenda de eventos culturales, deportivos e institucionales de la Municipalidad de Trancas.',
    }
  }
  if (pathname.startsWith('/noticias/')) {
    return {
      title: 'Noticia | Municipalidad de Trancas',
      description:
        'Lee comunicados y noticias oficiales de la Municipalidad de Trancas.',
      skip: true,
    }
  }
  if (pathname === '/noticias' || pathname === '/news') {
    return {
      title: 'Noticias de Trancas | Municipalidad de Trancas',
      description:
        'Todo lo que pasa en el municipio: obras, salud, educación, cultura y la vida de cada barrio.',
    }
  }
  if (pathname === '/services') {
    return {
      title: 'Tramites y servicios | Municipalidad de Trancas',
      description:
        'Consulta tramites, requisitos y servicios municipales de Trancas.',
    }
  }
  if (pathname.startsWith('/services/categoria/')) {
    return {
      title: 'Tramites por categoria | Municipalidad de Trancas',
      description:
        'Tramites y gestiones municipales organizados por area en Trancas.',
    }
  }
  if (pathname === '/atencion-ciudadano') {
    return {
      title: 'Atencion al ciudadano | Municipalidad de Trancas',
      description:
        'Canal oficial para consultas y contacto con la Municipalidad de Trancas.',
    }
  }
  if (pathname === '/gobierno/intendencia') {
    return {
      title: 'Intendencia | Municipalidad de Trancas',
      description:
        'Quién está a cargo de la Intendencia de Trancas, sus ejes de gestión y cómo contactarla.',
    }
  }
  if (pathname === '/fiesta-del-caballo') {
    if (!fdcPublic) {
      return { title: DEFAULT_TITLE, description: DEFAULT_DESCRIPTION, noIndex: true }
    }
    return {
      title: 'Fiesta del Caballo 2026 | Municipalidad de Trancas',
      description:
        'Fiesta Nacional e Internacional del Caballo en Trancas: cronograma, cartelera, entradas, mapa y novedades del evento.',
    }
  }
  if (pathname === '/gobierno/oferta-academica') {
    return {
      title: 'Oferta academica | Municipalidad de Trancas',
      description:
        'Oferta academica y formativa en Trancas: terciaria, cursos, idiomas y articulacion universitaria. Informacion orientativa para vecinos.',
    }
  }
  if (pathname === '/catalogo-gastronomico' || pathname === '/turismo/gastronomia') {
    return {
      title: 'Gastronomía | Descubrí Trancas',
      description:
        'Bares, cafeterias, restaurantes y propuestas gastronomicas de Trancas: nombre, ubicacion, telefono y descripcion de cada local.',
    }
  }
  if (pathname === '/catalogo-hospedajes' || pathname === '/turismo/hospedajes') {
    return {
      title: 'Hospedajes | Descubrí Trancas',
      description:
        'Hoteles, cabanas, hostels y alojamientos de Trancas: nombre, ubicacion, telefono y descripcion de cada hospedaje.',
    }
  }
  if (pathname === '/history') {
    return {
      title: 'Historia y patrimonio | Municipalidad de Trancas',
      description:
        'Historia local, identidad cultural y patrimonio del departamento de Trancas, Tucuman.',
    }
  }
  if (pathname === '/turismo') {
    return {
      title: 'Descubrí Trancas | Guía turística',
      description:
        'Historia, paisajes, gastronomía y hospedajes. Guía turística municipal de Trancas.',
    }
  }
  if (pathname.startsWith('/turismo/lugares/') || pathname.startsWith('/turismo/atractivos/')) {
    return {
      title: 'Atractivo turístico | Municipalidad de Trancas',
      description:
        'Informacion, ubicacion y detalles de un punto turistico de Trancas.',
    }
  }
  if (pathname === '/agenda') {
    return {
      title: 'Eventos en Trancas | Municipalidad de Trancas',
      description: 'Ferias, música, deporte, cultura y actos en Trancas: qué hacer, cuándo y dónde.',
    }
  }
  if (pathname.startsWith('/agenda/')) {
    return {
      title: 'Evento | Municipalidad de Trancas',
      description: 'Detalle de un evento de la agenda municipal de Trancas.',
    }
  }
  if (pathname === '/obras') {
    return {
      title: 'Obras en Trancas | Municipalidad de Trancas',
      description: 'Qué obras se están haciendo en Trancas, dónde y cómo viene cada una.',
    }
  }
  if (pathname.startsWith('/obras/')) {
    return {
      title: 'Obra | Municipalidad de Trancas',
      description: 'Detalle de una obra pública en Trancas.',
    }
  }
  if (pathname === '/mapa') {
    return {
      title: 'Mapa de Trancas | Municipalidad de Trancas',
      description: 'Mapa interactivo de lugares, obras y servicios del municipio de Trancas.',
    }
  }
  if (pathname === '/participa') {
    return {
      title: 'Participá | Municipalidad de Trancas',
      description: 'Reportes vecinales y encuestas del municipio de Trancas.',
    }
  }
  if (pathname === '/accesibilidad') {
    return {
      title: 'Accesibilidad | Municipalidad de Trancas',
      description: 'Accesibilidad del portal oficial de la Municipalidad de Trancas.',
    }
  }
  if (pathname === '/privacidad') {
    return {
      title: 'Privacidad | Municipalidad de Trancas',
      description: 'Privacidad y datos personales en el portal de la Municipalidad de Trancas.',
    }
  }
  if (pathname === '/terminos') {
    return {
      title: 'Términos de uso | Municipalidad de Trancas',
      description: 'Términos de uso del sitio oficial de la Municipalidad de Trancas.',
    }
  }
  if (pathname === '/mapa-del-sitio') {
    return {
      title: 'Mapa del sitio | Municipalidad de Trancas',
      description: 'Índice de páginas del portal oficial de Trancas.',
    }
  }
  if (pathname === '/gobierno/legislador-este') {
    return {
      title: 'Legislador por el Este | Municipalidad de Trancas',
      description: 'Representación legislativa del Este tucumano y articulación con Trancas.',
    }
  }
  if (pathname === '/gobierno/concejo-deliberante') {
    return {
      title: 'Concejo Deliberante | Municipalidad de Trancas',
      description: 'Quiénes integran el Concejo Deliberante de Trancas, sus comisiones, cuándo sesiona y cómo contactarlo.',
    }
  }
  return { title: DEFAULT_TITLE, description: DEFAULT_DESCRIPTION }
}

function setJsonLd(baseUrl) {
  const id = 'seo-local-government-jsonld'
  let node = document.getElementById(id)
  if (!node) {
    node = document.createElement('script')
    node.type = 'application/ld+json'
    node.id = id
    document.head.appendChild(node)
  }
  node.text = JSON.stringify({
    '@context': 'https://schema.org',
    '@type': 'GovernmentOrganization',
    name: 'Municipalidad de Trancas',
    url: baseUrl,
    logo: `${baseUrl}/favicon.png?v=2`,
    areaServed: 'Trancas, Tucumán, Argentina',
    telephone: `+${MUNICIPAL_WHATSAPP.phone}`,
    contactPoint: {
      '@type': 'ContactPoint',
      contactType: 'customer service',
      telephone: `+${MUNICIPAL_WHATSAPP.phone}`,
      availableLanguage: ['Spanish'],
    },
    sameAs: [SOCIAL_LINKS.instagram, SOCIAL_LINKS.facebook, SOCIAL_LINKS.youtube],
  })
}

export function SeoManager() {
  const { pathname } = useLocation()
  const { isPublic: fdcPublic } = useFdcPublic()
  const seo = useMemo(() => routeSeo(pathname, { fdcPublic }), [pathname, fdcPublic])

  useEffect(() => {
    if (seo.skip) return
    const baseUrl = window.location.origin
    const canonicalUrl = `${baseUrl}${pathname || '/'}`
    const imageUrl = `${baseUrl}/favicon.png?v=2`

    document.title = seo.title || DEFAULT_TITLE

    ensureMetaByName('description').setAttribute(
      'content',
      seo.description || DEFAULT_DESCRIPTION,
    )
    ensureMetaByName('robots').setAttribute(
      'content',
      seo.noIndex
        ? 'noindex, nofollow'
        : 'index, follow, max-image-preview:large',
    )

    ensureMetaByProperty('og:type').setAttribute('content', 'website')
    ensureMetaByProperty('og:site_name').setAttribute('content', 'Municipalidad de Trancas')
    ensureMetaByProperty('og:title').setAttribute('content', seo.title || DEFAULT_TITLE)
    ensureMetaByProperty('og:description').setAttribute(
      'content',
      seo.description || DEFAULT_DESCRIPTION,
    )
    ensureMetaByProperty('og:url').setAttribute('content', canonicalUrl)
    ensureMetaByProperty('og:image').setAttribute('content', imageUrl)

    ensureMetaByName('twitter:card').setAttribute('content', 'summary_large_image')
    ensureMetaByName('twitter:title').setAttribute('content', seo.title || DEFAULT_TITLE)
    ensureMetaByName('twitter:description').setAttribute(
      'content',
      seo.description || DEFAULT_DESCRIPTION,
    )
    ensureMetaByName('twitter:image').setAttribute('content', imageUrl)

    ensureCanonical().setAttribute('href', canonicalUrl)
    setJsonLd(baseUrl)
  }, [pathname, seo])

  return null
}
