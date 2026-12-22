import { NewsIcon } from './NewsIcon.jsx'

const CHANNELS = {
  whatsapp: ['whatsapp', 'Compartir por WhatsApp'],
  facebook: ['facebook', 'Compartir en Facebook'],
  twitter: ['x', 'Compartir en X'],
  copy_link: ['link', 'Copiar enlace'],
  native: ['share', 'Más opciones para compartir'],
}

export function ShareButtons({ onShare, channels }) {
  return channels
    .filter((channel) => channel !== 'native' || typeof navigator.share === 'function')
    .map((channel) => {
      const [icon, label] = CHANNELS[channel]
      return (
        <button
          key={channel}
          type="button"
          className={`nt-sh nt-sh--${channel}`}
          aria-label={label}
          title={label}
          onClick={() => onShare(channel)}
        >
          <NewsIcon name={icon} size={18} />
        </button>
      )
    })
}
