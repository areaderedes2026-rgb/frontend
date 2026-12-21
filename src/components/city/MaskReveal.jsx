import { useEffect, useRef, useState } from 'react'

export function MaskReveal({ children, className = '', delayMs = 0, as: Tag = 'div' }) {
  const ref = useRef(null)
  const [shown, setShown] = useState(false)

  useEffect(() => {
    const el = ref.current
    if (!el) return undefined
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (reduce) {
      setShown(true)
      return undefined
    }
    const obs = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setShown(true)
          obs.disconnect()
        }
      },
      { threshold: 0.2, rootMargin: '0px 0px -8% 0px' },
    )
    obs.observe(el)
    return () => obs.disconnect()
  }, [])

  return (
    <Tag ref={ref} className={`overflow-hidden ${className}`}>
      <span
        className={`block motion-safe:transition-transform motion-safe:duration-[450ms] motion-safe:ease-[cubic-bezier(.22,1,.36,1)] ${
          shown ? 'translate-y-0' : 'translate-y-[110%]'
        } motion-reduce:translate-y-0`}
        style={{ transitionDelay: shown ? `${delayMs}ms` : '0ms' }}
      >
        {children}
      </span>
    </Tag>
  )
}
