export function EmptyState({ title, detail, action = null, className = '' }) {
  return (
    <div className={`rounded-[24px] border border-dashed border-city-border bg-white px-5 py-8 text-center ${className}`}>
      <p className="text-base font-bold text-city-ink">{title}</p>
      {detail ? <p className="mt-1 text-sm text-city-muted">{detail}</p> : null}
      {action ? <div className="mt-4">{action}</div> : null}
    </div>
  )
}
