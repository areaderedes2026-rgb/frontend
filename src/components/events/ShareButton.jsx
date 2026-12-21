import { useState } from 'react'

export function ShareButton({ title, url, className = '', square = false, label = 'Compartir' }) {
  const [copied, setCopied] = useState(false)

  async function share() {
    try {
      if (navigator.share) {
        await navigator.share({ title, url })
        return
      }
    } catch {
      /* cancelado */
    }
    try {
      await navigator.clipboard.writeText(url)
      setCopied(true)
      window.setTimeout(() => setCopied(false), 1600)
    } catch {
      /* ignore */
    }
  }

  return (
    <button
      type="button"
      onClick={() => void share()}
      className={
        square
          ? `inline-flex h-11 w-11 min-h-11 min-w-11 items-center justify-center rounded-full border border-city-border bg-white text-city-ink ${className}`
          : `inline-flex h-11 min-h-11 items-center justify-center rounded-full border border-city-border bg-white px-4 text-sm font-semibold text-city-ink ${className}`
      }
      aria-label={copied ? 'Link copiado' : label}
    >
      {square ? (
        <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="1.8" aria-hidden>
          <path strokeLinecap="round" strokeLinejoin="round" d="M7 12v7h10v-7M12 3v12M8 7l4-4 4 4" />
        </svg>
      ) : copied ? (
        'Copiado'
      ) : (
        label
      )}
    </button>
  )
}
