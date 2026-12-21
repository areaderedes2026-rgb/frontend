import { useCountUp } from '../../hooks/useCountUp.js'

export function ProgressBar({
  value,
  colorClass = 'bg-city-sun',
  className = '',
  label,
}) {
  const goal = Math.max(0, Math.min(100, Math.round(Number(value) || 0)))
  const { ref, value: now } = useCountUp(goal, { duration: 900 })

  return (
    <div
      ref={ref}
      role="progressbar"
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={now}
      aria-label={label || `Avance ${now}%`}
      className={`h-2 overflow-hidden rounded-full bg-[#EEF0EA] ${className}`}
    >
      <div
        className={`h-full rounded-full ${colorClass} motion-reduce:transition-none`}
        style={{
          width: `${now}%`,
          transition: 'width 900ms cubic-bezier(0.22, 1, 0.36, 1)',
        }}
      />
    </div>
  )
}
