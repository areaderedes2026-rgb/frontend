import { useRadio } from '../../context/radioContext.js'
import { IconPause, IconPlay } from './cityIcons.jsx'

export function RadioEq({ playing, className = '' }) {
  return (
    <div className={`flex h-6 items-end gap-[3px] ${className}`} aria-hidden>
      {[0, 1, 2, 3, 4].map((i) => (
        <span
          key={i}
          className={`city-eq-bar w-[3px] rounded-full bg-sky-200 ${playing ? '' : 'opacity-50'}`}
          style={{
            height: `${10 + (i % 3) * 5}px`,
            animationDelay: `${i * 0.12}s`,
            animationPlayState: playing ? 'running' : 'paused',
          }}
        />
      ))}
    </div>
  )
}

export function RadioPlayButton({ className = '', iconClassName = 'h-4 w-4' }) {
  const { toggle, playing, connecting, status } = useRadio()
  const label = playing || connecting ? 'Pausar radio' : 'Escuchar radio en vivo'

  return (
    <button
      type="button"
      onClick={toggle}
      aria-label={label}
      className={`city-press inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-white text-city-ink shadow-sm focus:outline-none focus-visible:ring-2 focus-visible:ring-sky-300 ${className}`}
    >
      {connecting && status !== 'playing' ? (
        <span className="h-4 w-4 animate-spin rounded-full border-2 border-city-ink/20 border-t-city-ink" aria-hidden />
      ) : playing ? (
        <IconPause className={iconClassName} />
      ) : (
        <IconPlay className={`ml-0.5 ${iconClassName}`} />
      )}
    </button>
  )
}
