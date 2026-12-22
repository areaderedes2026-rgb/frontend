import { useEffect, useRef, useState } from 'react'

function getPrefersReducedMotion() {
  if (typeof window === 'undefined') return false
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches
}

const VARIANTS = {
  default: {
    hidden: 'translate-y-3',
    shown: 'translate-y-0',
    transition: 'duration-[400ms] ease-[cubic-bezier(0.22,1,0.36,1)]',
    rootMargin: '0px 0px 12% 0px',
  },
  newsCard: {
    hidden: 'translate-y-3',
    shown: 'translate-y-0',
    transition: 'duration-[400ms] ease-[cubic-bezier(0.22,1,0.36,1)]',
    rootMargin: '0px 0px 16% 0px',
  },
  slow: {
    hidden: 'translate-y-2',
    shown: 'translate-y-0',
    transition: 'duration-[280ms] ease-[cubic-bezier(0.22,1,0.36,1)]',
    rootMargin: '0px 0px 12% 0px',
  },
  newsCardSlow: {
    hidden: 'translate-y-2',
    shown: 'translate-y-0',
    transition: 'duration-[280ms] ease-[cubic-bezier(0.22,1,0.36,1)]',
    rootMargin: '0px 0px 16% 0px',
  },
}

/**
 * El contenido es SIEMPRE visible (opacity 100).
 * La animación solo mueve un poco en Y si el observer llega a disparar.
 */
export function RevealOnScroll({
  children,
  className = '',
  delayMs = 0,
  disabled = false,
  variant = 'default',
}) {
  const ref = useRef(null)
  const [entered, setEntered] = useState(false)
  const [reduceMotion, setReduceMotion] = useState(getPrefersReducedMotion)

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)')
    const sync = () => setReduceMotion(mq.matches)
    mq.addEventListener('change', sync)
    return () => mq.removeEventListener('change', sync)
  }, [])

  const v = VARIANTS[variant] ?? VARIANTS.default

  useEffect(() => {
    if (disabled || reduceMotion) {
      setEntered(true)
      return undefined
    }
    const el = ref.current
    if (!el) return undefined

    const obs = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setEntered(true)
          obs.disconnect()
        }
      },
      { threshold: 0.01, rootMargin: v.rootMargin },
    )
    obs.observe(el)
    const fallbackId = window.setTimeout(() => setEntered(true), 80)
    return () => {
      obs.disconnect()
      window.clearTimeout(fallbackId)
    }
  }, [disabled, reduceMotion, v.rootMargin])

  const animate = !disabled && !reduceMotion

  return (
    <div
      ref={ref}
      className={`${className} opacity-100 ${
        animate ? (entered ? v.shown : v.hidden) : ''
      } ${animate ? `transition-transform ${v.transition}` : ''} motion-reduce:translate-y-0 motion-reduce:transition-none`.trim()}
      style={animate && entered && delayMs ? { transitionDelay: `${Math.min(delayMs, 180)}ms` } : undefined}
    >
      {children}
    </div>
  )
}
