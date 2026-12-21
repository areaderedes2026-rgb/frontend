import { Link } from 'react-router-dom'
import { Container } from '../../components/ui/Container.jsx'
import { usePageSeo } from '../../hooks/usePageSeo.js'

const PAGES = {
  accesibilidad: {
    title: 'Accesibilidad',
    heading: 'Accesibilidad',
    description: 'Compromiso de accesibilidad del portal oficial de la Municipalidad de Trancas.',
  },
  privacidad: {
    title: 'Privacidad',
    heading: 'Privacidad',
    description: 'Información sobre el tratamiento de datos en el portal de la Municipalidad de Trancas.',
  },
  terminos: {
    title: 'Términos de uso',
    heading: 'Términos de uso',
    description: 'Condiciones de uso del sitio oficial de la Municipalidad de Trancas.',
  },
}

export function LegalPage({ slug }) {
  const page = PAGES[slug] || PAGES.accesibilidad
  usePageSeo({
    title: `${page.title} | Municipalidad de Trancas`,
    description: page.description,
  })

  return (
    <section className="city-section">
      <Container className="max-w-3xl">
        <p className="text-[12px] font-bold uppercase tracking-[0.16em] text-city-muted">
          Sitio oficial
        </p>
        <h1 className="mt-2 font-display text-[clamp(2rem,1.2rem+2.4vw,3.25rem)] font-bold tracking-[-0.03em] text-city-ink">
          {page.heading}
        </h1>
        <p className="mt-4 text-[16px] leading-relaxed text-city-muted">
          El texto definitivo de esta página lo publica el municipio desde el panel de administración.
          Hasta que esté cargado, este sitio no muestra un contenido de ejemplo.
        </p>
        <p className="mt-3 text-[16px] leading-relaxed text-city-muted">
          Si necesitás una consulta puntual, usá{' '}
          <Link to="/atencion-ciudadano" className="font-semibold text-city-blue">
            Atención al vecino
          </Link>{' '}
          o el WhatsApp oficial.
        </p>
      </Container>
    </section>
  )
}
