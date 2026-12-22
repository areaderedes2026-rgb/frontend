import { useEffect, useState } from 'react'

export function ReadingProgress() {
  const [progress, setProgress] = useState(0)

  useEffect(() => {
    const onScroll = () => {
      const el = document.documentElement
      // En una nota se mide hasta el final del texto, no hasta el pie del sitio.
      const article = document.querySelector('[data-reading-end]')
      const max = article
        ? article.getBoundingClientRect().bottom + el.scrollTop - el.clientHeight
        : el.scrollHeight - el.clientHeight
      setProgress(max > 0 ? Math.min(100, (el.scrollTop / max) * 100) : 0)
    }
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  return (
    <div className="reading-progress pointer-events-none fixed inset-x-0 top-0 z-[90] h-0.5 bg-transparent" aria-hidden>
      <div className="h-full bg-city-blue transition-[width] duration-150" style={{ width: `${progress}%` }} />
    </div>
  )
}
