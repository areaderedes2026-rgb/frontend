import { MaskReveal } from './MaskReveal.jsx'

export function SectionHeader({
  title,
  highlight,
  description,
  action = null,
  className = '',
  titleId,
  actionWide = false,
  showActionOnMobile = true,
}) {
  return (
    <header
      className={`flex flex-col gap-4 min-[1200px]:flex-row min-[1200px]:items-end min-[1200px]:justify-between min-[1200px]:gap-10 ${className}`}
    >
      <div className="min-w-0 max-w-3xl">
        <MaskReveal as="h2" className="font-display text-[clamp(2rem,1.15rem+3.2vw,3.5rem)] font-bold leading-[1.05] tracking-[-0.025em] text-city-ink">
          <span id={titleId}>
            {title}
            {highlight ? <span className="text-city-blue"> {highlight}</span> : null}
          </span>
        </MaskReveal>
        {description ? (
          <p className="mt-3 max-w-[440px] text-[15px] leading-relaxed text-city-muted min-[1200px]:hidden">
            {description}
          </p>
        ) : null}
      </div>
      <div
        className={`hidden min-w-0 shrink-0 min-[1200px]:block ${
          actionWide ? 'min-[1200px]:max-w-2xl min-[1200px]:flex-1' : 'min-[1200px]:max-w-[440px]'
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
