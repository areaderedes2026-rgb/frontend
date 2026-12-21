import { useEffect, useRef, useState } from 'react'

function TypingDots() {
  return (
    <span className="inline-flex items-center gap-1 px-1" aria-hidden>
      <span className="emergency-dot h-1.5 w-1.5 rounded-full bg-slate-400" />
      <span className="emergency-dot h-1.5 w-1.5 rounded-full bg-slate-400" style={{ animationDelay: '120ms' }} />
      <span className="emergency-dot h-1.5 w-1.5 rounded-full bg-slate-400" style={{ animationDelay: '240ms' }} />
    </span>
  )
}

export function ChatMockup({ neighbor, reply, className = '' }) {
  const rootRef = useRef(null)
  const [step, setStep] = useState(0)

  useEffect(() => {
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (reduce) {
      setStep(3)
      return undefined
    }
    const el = rootRef.current
    if (!el) return undefined
    let timers = []
    const obs = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return
        obs.disconnect()
        setStep(1)
        timers.push(window.setTimeout(() => setStep(2), 700))
        timers.push(window.setTimeout(() => setStep(3), 1600))
      },
      { threshold: 0.35 },
    )
    obs.observe(el)
    return () => {
      obs.disconnect()
      timers.forEach((t) => window.clearTimeout(t))
    }
  }, [])

  return (
    <div
      ref={rootRef}
      className={`w-full max-w-[300px] rounded-[28px] bg-white p-4 shadow-[0_28px_50px_-18px_rgba(0,0,0,0.45)] ${className}`}
    >
      <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
        <img src="/favicon.png" alt="" className="h-8 w-8 rounded-full object-cover" />
        <p className="text-sm font-bold text-city-ink">Municipalidad de Trancas</p>
      </div>
      <div className="mt-3 space-y-2">
        {step >= 1 ? (
          <p className="ml-8 rounded-2xl rounded-tr-md bg-[#D9FDD3] px-3 py-2 text-[13px] leading-snug text-city-ink">
            {neighbor}
          </p>
        ) : null}
        {step === 2 ? (
          <p className="mr-8 inline-flex rounded-2xl rounded-tl-md bg-slate-100 px-3 py-2">
            <TypingDots />
            <span className="sr-only">Escribiendo</span>
          </p>
        ) : null}
        {step >= 3 ? (
          <p className="mr-8 rounded-2xl rounded-tl-md bg-slate-100 px-3 py-2 text-[13px] leading-snug text-city-ink">
            {reply}
          </p>
        ) : null}
      </div>
    </div>
  )
}
