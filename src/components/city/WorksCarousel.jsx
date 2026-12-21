import { useEffect, useRef, useState } from 'react'
import { WorkCard } from './WorkCard.jsx'

export function WorksCarousel({ works = [], className = '' }) {
  const scrollerRef = useRef(null)
  const [index, setIndex] = useState(0)

  useEffect(() => {
    const el = scrollerRef.current
    if (!el) return undefined
    function onScroll() {
      const cards = [...el.querySelectorAll('[data-work-slide]')]
      if (!cards.length) return
      const mid = el.scrollLeft + el.clientWidth * 0.4
      let best = 0
      let dist = Infinity
      cards.forEach((card, i) => {
        const d = Math.abs(card.offsetLeft - el.scrollLeft)
        if (d < dist) {
          dist = d
          best = i
        }
      })
      void mid
      setIndex(best)
    }
    el.addEventListener('scroll', onScroll, { passive: true })
    return () => el.removeEventListener('scroll', onScroll)
  }, [works.length])

  function goTo(i) {
    const el = scrollerRef.current
    const card = el?.querySelectorAll('[data-work-slide]')[i]
    card?.scrollIntoView({ behavior: 'smooth', inline: 'start', block: 'nearest' })
  }

  return (
    <div className={className}>
      <div
        ref={scrollerRef}
        className="flex snap-x snap-mandatory gap-[14px] overflow-x-auto pb-1 pr-4 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
        tabIndex={0}
        role="region"
        aria-label="Obras en marcha"
        onKeyDown={(e) => {
          if (e.key === 'ArrowRight') goTo(Math.min(works.length - 1, index + 1))
          if (e.key === 'ArrowLeft') goTo(Math.max(0, index - 1))
        }}
      >
        {works.map((work) => (
          <div
            key={work.id}
            data-work-slide
            className="w-[85%] shrink-0 snap-start"
          >
            <WorkCard work={work} />
          </div>
        ))}
      </div>
      {works.length > 1 ? (
        <div className="mt-4 flex justify-center gap-2" role="tablist" aria-label="Obras">
          {works.map((work, i) => (
            <button
              key={work.id}
              type="button"
              role="tab"
              aria-selected={i === index}
              aria-label={`Ver obra ${i + 1}`}
              className={`h-2 min-h-11 min-w-11 rounded-full px-0 ${
                i === index ? 'w-7 bg-city-ink' : 'w-2 bg-[#D5D8D0]'
              } flex items-center justify-center`}
              onClick={() => goTo(i)}
            >
              <span
                className={`block h-2 rounded-full ${i === index ? 'w-7 bg-city-ink' : 'w-2 bg-[#D5D8D0]'}`}
              />
            </button>
          ))}
        </div>
      ) : null}
    </div>
  )
}
