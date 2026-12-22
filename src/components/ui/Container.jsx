export function Container({ children, className = '', size = 'default' }) {
  const sizeClass =
    size === 'wide'
      ? 'w-full min-w-0 px-3 sm:px-4 lg:px-5'
      : 'mx-auto w-full min-w-0 max-w-[min(100%,var(--page-max,90rem))] px-4 min-[400px]:px-5 sm:px-6 lg:px-8 xl:px-[var(--page-gutter,2.5rem)]'

  return <div className={`${sizeClass} ${className}`.trim()}>{children}</div>
}
