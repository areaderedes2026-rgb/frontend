import { NewsIcon } from './NewsIcon.jsx'

export function WhatsappCard({ url }) {
  if (!url) return null
  return (
    <section className="nt-c nt-box nt-wa" aria-labelledby="nt-wa">
      <h2 id="nt-wa">
        <NewsIcon name="whatsapp" /> Noticias por WhatsApp
      </h2>
      <p>Sumate al canal oficial y recibí las novedades del municipio.</p>
      <a href={url} target="_blank" rel="noreferrer" className="nt-btn nt-btn--w">
        Unirme al canal
      </a>
    </section>
  )
}
