export function HighlightBlock({ text }) {
  const value = String(text || '').trim()
  if (!value) return null
  return (
    <aside className="my-8 rounded-[24px] bg-[#EEF0EA] px-5 py-5 sm:px-6">
      <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-city-muted">Destacado</p>
      <p className="mt-2 text-[17px] font-semibold leading-relaxed text-city-ink">{value}</p>
    </aside>
  )
}
