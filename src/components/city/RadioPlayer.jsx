import { RadioEq, RadioPlayButton } from './RadioPlayButton.jsx'
import { useRadio } from '../../context/radioContext.js'

export function RadioPlayer({ radio, compact = false }) {
  const { playing, connecting, error, status } = useRadio()
  const subtitle =
    status === 'error'
      ? error
      : connecting
        ? 'Conectando…'
        : radio?.subtitle || 'En vivo'

  return (
    <div className={`flex min-w-0 items-center gap-3 ${compact ? 'py-1' : ''}`}>
      <RadioPlayButton />
      <div className="min-w-0 flex-1">
        <p className="truncate text-sm font-semibold text-white">{radio?.label}</p>
        <p className="truncate text-xs text-white/70">{subtitle}</p>
      </div>
      <RadioEq playing={playing} />
    </div>
  )
}
