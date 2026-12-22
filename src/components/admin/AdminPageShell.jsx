import { Link } from 'react-router-dom'

/**
 * Contenedor de página admin: breadcrumb, cabecera editorial ligera al portal, cuerpo en tarjeta o plano.
 */
export function AdminPageShell({
  backTo = '/admin/dashboard',
  backLabel = 'Volver al panel',
  showBackLink = true,
  eyebrow = 'Administración',
  title,
  subtitle,
  actions,
  children,
  maxWidthClass = 'max-w-3xl',
  variant = 'card',
  /** 'default' | 'compact' — menos margen y título más chico. */
  headerSize = 'default',
  /** Clases extra en el envoltorio del contenido principal */
  contentClassName = '',
  /** Altura de viewport: sin scroll de página, el cuerpo ocupa el resto. */
  fillViewport = false,
}) {
  const fill = fillViewport
  const compact = headerSize === 'compact' || fill
  const body =
    variant === 'card' ? (
      <div
        className={`admin-fade-up rounded-3xl border border-slate-200/80 bg-white p-6 shadow-sm sm:p-8 lg:p-9 ${
          fill ? 'flex min-h-0 flex-1 flex-col overflow-hidden p-4 sm:p-5 lg:p-5' : ''
        } ${contentClassName}`.trim()}
      >
        {children}
      </div>
    ) : (
      <div
        className={`${fill ? 'flex min-h-0 flex-1 flex-col' : 'admin-fade-up space-y-6'} ${contentClassName}`.trim()}
      >
        {children}
      </div>
    )

  const hasHeader = Boolean(title || eyebrow || subtitle)
  const showHeader = hasHeader
  const actionsTopMargin = showBackLink || showHeader ? (compact ? 'mt-3' : 'mt-6') : ''
  const bodyTopMargin = fill
    ? 'mt-3 flex min-h-0 flex-1 flex-col'
    : showBackLink || showHeader || actions
      ? compact
        ? 'mt-4'
        : 'mt-8 sm:mt-10'
      : ''

  return (
    <div
      className={
        fill
          ? 'flex h-full min-h-0 w-full flex-col'
          : `mx-auto w-full ${maxWidthClass}`
      }
    >
      {showBackLink ? (
        <Link
          to={backTo}
          className="inline-flex items-center gap-2 text-sm font-semibold text-sky-700 transition-colors hover:text-sky-900"
        >
          <span aria-hidden className="text-base leading-none">
            ←
          </span>
          {backLabel}
        </Link>
      ) : null}

      {showHeader ? (
        <header
          className={`shrink-0 ${showBackLink ? 'mt-5 sm:mt-6' : ''} ${
            fill ? 'flex flex-wrap items-end justify-between gap-3' : ''
          }`.trim()}
        >
          <div className="min-w-0">
            {eyebrow ? (
              <p className="text-xs font-semibold uppercase tracking-[0.22em] text-sky-700">
                {eyebrow}
              </p>
            ) : null}
            {title ? (
              <h1
                className={
                  compact
                    ? 'mt-1 line-clamp-2 text-xl font-bold tracking-tight text-slate-900 sm:text-2xl'
                    : 'mt-2 text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl'
                }
              >
                {title}
              </h1>
            ) : null}
            {subtitle ? (
              <p
                className={
                  compact
                    ? 'mt-1 max-w-3xl text-sm text-slate-600'
                    : 'mt-3 max-w-2xl text-base leading-relaxed text-slate-600 sm:text-lg'
                }
              >
                {subtitle}
              </p>
            ) : null}
          </div>
          {fill && actions ? <div className="flex shrink-0 items-center">{actions}</div> : null}
        </header>
      ) : null}

      {!fill && actions ? (
        <div
          className={`${actionsTopMargin} flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center sm:gap-4`.trim()}
        >
          {actions}
        </div>
      ) : null}

      <div className={bodyTopMargin}>{body}</div>
    </div>
  )
}
