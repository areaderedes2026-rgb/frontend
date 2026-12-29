import { instagramUrl } from '../../data/tourismCatalog.js'
import { toTelHref } from '../../utils/telHref.js'
import { buildWhatsAppUrl } from '../../utils/whatsapp.js'
import { NewsIcon } from '../news/NewsIcon.jsx'
import { TourismIcon } from './TourismIcon.jsx'

/** Solo los medios de contacto cargados. `name` completa lo que escucha un lector de pantalla. */
export function ContactLinks({ name, phone, whatsapp, email, instagram, children }) {
  const wa = buildWhatsAppUrl(whatsapp)
  const tel = toTelHref(phone)
  const ig = instagramUrl(instagram)
  if (!wa && !tel && !email && !ig && !children) return null
  return (
    <div className="tu-links">
      {wa ? (
        <a href={wa} target="_blank" rel="noreferrer" className="tu-link tu-link--wa" aria-label={`WhatsApp de ${name}`}>
          <NewsIcon name="whatsapp" size={18} /> WhatsApp
        </a>
      ) : null}
      {tel ? (
        <a href={tel} className="tu-link" aria-label={`Llamar a ${name}`}>
          <TourismIcon name="phone" size={18} /> Llamar
        </a>
      ) : null}
      {email ? (
        <a href={`mailto:${email}`} className="tu-link" aria-label={`Escribir un correo a ${name}`}>
          <TourismIcon name="mail" size={18} /> Correo
        </a>
      ) : null}
      {ig ? (
        <a href={ig} target="_blank" rel="noreferrer" className="tu-link" aria-label={`Instagram de ${name}`}>
          <TourismIcon name="instagram" size={18} /> Instagram
        </a>
      ) : null}
      {children}
    </div>
  )
}
