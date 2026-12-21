import { REPORT_STATUS_STEPS } from '../../data/civicStatus.js'

export function StatusStepper({ status, dismissedReason = '' }) {
  const dismissed = status === 'dismissed'
  const idx = REPORT_STATUS_STEPS.findIndex((s) => s.id === status)
  const current = dismissed ? REPORT_STATUS_STEPS.length : Math.max(0, idx)

  return (
    <div>
      <ol className="flex flex-wrap gap-2" aria-label={`Estado: ${dismissed ? 'No corresponde' : REPORT_STATUS_STEPS[current]?.label || ''}`}>
        {REPORT_STATUS_STEPS.map((step, i) => {
          const done = !dismissed && i <= current
          const isCurrent = !dismissed && i === current
          return (
            <li
              key={step.id}
              className={`rounded-full px-2.5 py-1 text-[11px] font-semibold ${
                done ? 'bg-sky-100 text-sky-900' : 'bg-slate-100 text-slate-500'
              } ${isCurrent ? 'ring-2 ring-city-blue' : ''}`}
            >
              {step.label}
            </li>
          )
        })}
        {dismissed ? (
          <li className="rounded-full bg-slate-200 px-2.5 py-1 text-[11px] font-semibold text-slate-700">
            No corresponde
          </li>
        ) : null}
      </ol>
      {dismissed && dismissedReason ? (
        <p className="mt-2 text-sm text-city-muted">{dismissedReason}</p>
      ) : null}
    </div>
  )
}
