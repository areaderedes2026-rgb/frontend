export function NearMeButton({ onClick, denied, loading }) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={denied}
      className="inline-flex h-[50px] shrink-0 items-center rounded-[16px] bg-white px-4 text-sm font-semibold text-city-ink shadow-city-card active:scale-97 disabled:opacity-50"
    >
      {loading ? 'Ubicando…' : denied ? 'Sin ubicación' : 'Cerca de mí'}
    </button>
  )
}
