import { Link } from 'react-router-dom'
import { useRadio } from '../../context/radioContext.js'
import { useFdcPublic } from '../../hooks/useFdcPublic.js'
import { APP_NAME, MUNICIPAL_WHATSAPP, ROUTES, SOCIAL_LINKS } from '../../utils/constants.js'
import { Container } from '../ui/Container.jsx'

function SocialPill({ href, label, children }) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noreferrer"
      aria-label={label}
      className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-white/14 text-[13px] font-bold uppercase text-white/85 transition hover:border-white/40 hover:bg-white/8 hover:text-white"
    >
      {children}
    </a>
  )
}

function FooterLink({ to, children }) {
  return (
    <Link
      to={to}
      className="inline-flex min-h-11 items-center text-[15px] text-white/78 transition hover:text-white"
    >
      {children}
    </Link>
  )
}

function FooterRadio() {
  const { label, subtitle, toggle, playing, connecting } = useRadio()
  return (
    <button
      type="button"
      onClick={() => toggle()}
      className="mt-4 flex w-full max-w-[280px] items-center gap-3 rounded-full bg-white/8 px-3 py-2 text-left ring-1 ring-white/10 transition hover:bg-white/12"
      aria-label={playing ? 'Pausar radio en vivo' : 'Escuchar la radio en vivo'}
    >
      <span className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-white text-city-ink">
        {playing || connecting ? (
          <span className="h-3.5 w-3.5 rounded-sm bg-city-ink" aria-hidden />
        ) : (
          <span
            className="ml-0.5 h-0 w-0 border-y-[7px] border-l-[12px] border-y-transparent border-l-city-ink"
            aria-hidden
          />
        )}
      </span>
      <span className="min-w-0">
        <span className="block truncate text-[15px] font-bold text-white">{label}</span>
        <span className="block truncate text-[13px] text-white/55">
          {connecting ? 'Conectando…' : playing ? 'En vivo ahora' : subtitle || 'Escuchá la radio en vivo'}
        </span>
      </span>
    </button>
  )
}

export function Footer() {
  const year = new Date().getFullYear()
  const { isPublic: fdcPublic } = useFdcPublic()
  const waHref = `https://wa.me/${MUNICIPAL_WHATSAPP.phone}`

  return (
    <footer className="relative mt-auto overflow-hidden bg-[#071018] text-white">
      <Container className="relative z-10 pt-12 pb-8 min-[768px]:pt-16 min-[1200px]:pt-20">
        <div className="grid gap-10 min-[1024px]:grid-cols-[minmax(220px,0.9fr)_repeat(4,minmax(0,1fr))] min-[1024px]:gap-8">
          <div>
            <div className="flex items-center gap-3">
              <img src="/favicon.png?v=2" alt="" width={48} height={48} className="h-12 w-12 rounded-full object-cover" />
              <div>
                <p className="font-display text-[18px] font-bold leading-tight">{APP_NAME}</p>
                <p className="mt-0.5 text-[11px] font-semibold uppercase tracking-[0.16em] text-white/45">
                  Tucumán · Argentina
                </p>
              </div>
            </div>
            <p className="mt-4 max-w-sm text-[14px] leading-relaxed text-white/62">
              Portal oficial. Atención al público de lunes a viernes en el edificio municipal.
            </p>
            <div className="mt-5 flex flex-wrap gap-2">
              <SocialPill href={SOCIAL_LINKS.facebook} label="Facebook de la Municipalidad de Trancas">
                f
              </SocialPill>
              <SocialPill href={SOCIAL_LINKS.instagram} label="Instagram de la Municipalidad de Trancas">
                ig
              </SocialPill>
              <SocialPill href={SOCIAL_LINKS.youtube} label="YouTube de la Municipalidad de Trancas">
                yt
              </SocialPill>
              <SocialPill href={waHref} label="WhatsApp oficial de la Municipalidad de Trancas">
                wa
              </SocialPill>
            </div>
            <FooterRadio />
          </div>

          <div>
            <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-white/45">Municipio</p>
            <ul className="mt-3 space-y-0.5">
              <li>
                <FooterLink to={ROUTES.governmentIntendencia}>Gobierno</FooterLink>
              </li>
              <li>
                <FooterLink to={ROUTES.areas}>Áreas municipales</FooterLink>
              </li>
              <li>
                <FooterLink to={ROUTES.news}>Noticias</FooterLink>
              </li>
              <li>
                <FooterLink to={ROUTES.atencionCiudadano}>Atención al vecino</FooterLink>
              </li>
              {fdcPublic ? (
                <li>
                  <FooterLink to={ROUTES.fiestaDelCaballo}>Fiesta del Caballo</FooterLink>
                </li>
              ) : null}
            </ul>
          </div>

          <div>
            <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-white/45">Ciudad</p>
            <ul className="mt-3 space-y-0.5">
              <li>
                <FooterLink to="/#tu-barrio">Tu barrio</FooterLink>
              </li>
              <li>
                <FooterLink to={ROUTES.works}>Obras en marcha</FooterLink>
              </li>
              <li>
                <FooterLink to={ROUTES.map}>Mapa</FooterLink>
              </li>
              <li>
                <FooterLink to={ROUTES.events}>Agenda</FooterLink>
              </li>
            </ul>
          </div>

          <div>
            <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-white/45">Servicios</p>
            <ul className="mt-3 space-y-0.5">
              <li>
                <FooterLink to={ROUTES.services}>Trámites y servicios</FooterLink>
              </li>
              <li>
                <FooterLink to={ROUTES.participa}>Participá</FooterLink>
              </li>
              <li>
                <FooterLink to={ROUTES.turismo}>Turismo</FooterLink>
              </li>
              <li>
                <FooterLink to={ROUTES.turismoGastronomia}>Gastronomía y hospedajes</FooterLink>
              </li>
            </ul>
          </div>

          <div>
            <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-white/45">Contacto</p>
            <ul className="mt-3 space-y-0.5">
              <li>
                <a
                  href={waHref}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex min-h-11 items-center text-[15px] text-white/78 hover:text-white"
                >
                  WhatsApp oficial
                </a>
              </li>
              <li>
                <FooterLink to="/#emergencias">Emergencias</FooterLink>
              </li>
              <li>
                <FooterLink to={ROUTES.news}>Prensa</FooterLink>
              </li>
              <li>
                <FooterLink to={ROUTES.map}>Cómo llegar</FooterLink>
              </li>
            </ul>
          </div>
        </div>

        <p className="mt-12 font-display text-[clamp(3.4rem,8vw,9.5rem)] font-bold leading-[0.85] tracking-[-0.06em] text-white">
          Trancas<span className="text-city-blue">.</span>
        </p>
      </Container>

      <div className="relative z-10 border-t border-white/10">
        <Container className="flex flex-col gap-3 py-5 text-[13px] text-white/55 min-[768px]:flex-row min-[768px]:items-center min-[768px]:justify-between">
          <p>
            © {year} {APP_NAME}
          </p>
          <nav aria-label="Enlaces legales" className="flex flex-wrap gap-x-3 gap-y-1">
            <Link to="/accesibilidad" className="min-h-11 inline-flex items-center hover:text-white">
              Accesibilidad
            </Link>
            <span aria-hidden className="hidden items-center min-[768px]:inline-flex">
              ·
            </span>
            <Link to="/privacidad" className="min-h-11 inline-flex items-center hover:text-white">
              Privacidad
            </Link>
            <span aria-hidden className="hidden items-center min-[768px]:inline-flex">
              ·
            </span>
            <Link to="/terminos" className="min-h-11 inline-flex items-center hover:text-white">
              Términos
            </Link>
            <span aria-hidden className="hidden items-center min-[768px]:inline-flex">
              ·
            </span>
            <Link to="/mapa-del-sitio" className="min-h-11 inline-flex items-center hover:text-white">
              Mapa del sitio
            </Link>
          </nav>
          <button
            type="button"
            className="inline-flex min-h-11 items-center justify-start text-white/78 hover:text-white min-[768px]:justify-end"
            onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
          >
            ↑ Volver arriba
          </button>
        </Container>
      </div>
    </footer>
  )
}
