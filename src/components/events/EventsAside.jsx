import { MUNICIPAL_WHATSAPP } from '../../utils/constants.js'
import { buildWhatsAppUrl } from '../../utils/whatsapp.js'
import { NewsIcon } from '../news/NewsIcon.jsx'
import { CalendarSync } from './CalendarSync.jsx'

const ASK_MESSAGE = 'Hola, quiero hacer una consulta sobre los eventos de Trancas.'

export function SyncCard() {
  return (
    <section className="nt-c nt-box nt-wa">
      <h2>
        <NewsIcon name="calendar" /> La agenda en tu calendario
      </h2>
      <p>Suscribite una vez y los eventos nuevos aparecen solos en tu celular.</p>
      <CalendarSync className="nt-btn nt-btn--w">Sumar a mi calendario</CalendarSync>
    </section>
  )
}

export function AskCard() {
  const href = buildWhatsAppUrl(MUNICIPAL_WHATSAPP.phone, ASK_MESSAGE)
  if (!href) return null
  return (
    <section className="nt-c nt-box">
      <h2>
        <NewsIcon name="whatsapp" /> ¿Tenés una duda?
      </h2>
      <p className="ev-ask">Consultanos por WhatsApp sobre horarios, lugares o cómo participar.</p>
      <a className="nt-btn ev-btn--line" href={href} target="_blank" rel="noreferrer">
        Escribir por WhatsApp
      </a>
    </section>
  )
}
