import { Outlet, useLocation } from 'react-router-dom'

export function PageTransitionOutlet({ className = '' }) {
  const { pathname } = useLocation()
  return (
    <div key={pathname} className={`city-page relative min-w-0 w-full ${className}`.trim()}>
      <Outlet />
    </div>
  )
}
