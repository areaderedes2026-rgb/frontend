export function SectionHeader({
  number,
  eyebrow,
  title,
  highlight,
  description,
  action = null,
  className = '',
  titleId,
  actionWide = false,
  showActionOnMobile = true,
}) {
  const padded = String(number ?? '').padStart(2, '0')

  return (
    <header
      className={`flex flex-col gap-4 min-[1200px]:flex-row min-[1200px]:items-end min-[1200px]:justify-between min-[1200px]:gap-10 ${className}`}
    >
      <div className="min-w-0 max-w-3xl">
        <p className="flex items-center gap-2.5">
          <span className="inline-flex h-[26px] w-[26px] items-center justify-center rounded-[8px] bg-city-ink text-[11px] font-bold text-white">
            {padded}
          </span>
          <span className="text-[12px] font-semibold uppercase tracking-[0.14em] text-city-muted">
            {eyebrow}
          </span>
        </p>
        <h2
          id={titleId}
          className="mt-3 font-display text-[38px] font-bold leading-[1.05] tracking-[-0.025em] text-city-ink min-[1200px]:text-[56px]"
        >
          {title}
          {highlight ? <span className="text-city-blue"> {highlight}</span> : null}
        </h2>
        {description ? (
          <p className="mt-3 max-w-[440px] text-[15px] leading-relaxed text-city-muted min-[1200px]:hidden">
            {description}
          </p>
        ) : null}
      </div>
      <div
        className={`hidden min-w-0 shrink-0 min-[1200px]:block ${
          actionWide ? 'min-[1200px]:max-w-xl min-[1200px]:flex-1' : 'min-[1200px]:max-w-[440px]'
        }`}
      >
        {description ? (
          <p className="text-[16.5px] leading-relaxed text-city-muted">{description}</p>
        ) : null}
        {action}
      </div>
      {action && showActionOnMobile ? <div className="min-[1200px]:hidden">{action}</div> : null}
    </header>
  )
}
