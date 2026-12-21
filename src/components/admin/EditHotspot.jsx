export function EditHotspot({ label, onClick, className = '' }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={label}
      title={label}
      className={`pointer-events-auto inline-flex h-10 w-10 items-center justify-center rounded-full border border-white/25 bg-white/95 text-slate-800 shadow-lg shadow-slate-900/20 backdrop-blur transition hover:scale-105 hover:bg-white focus:outline-none focus-visible:ring-2 focus-visible:ring-sky-400 ${className}`.trim()}
    >
      <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" aria-hidden>
        <path
          d="M4 20h4.5L19 9.5a1.8 1.8 0 0 0 0-2.5L17 5a1.8 1.8 0 0 0-2.5 0L4 15.5V20Z"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinejoin="round"
        />
        <path d="M14 6.5 17.5 10" stroke="currentColor" strokeWidth="1.8" />
      </svg>
    </button>
  )
}
