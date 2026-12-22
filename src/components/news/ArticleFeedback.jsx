export function ArticleFeedback({ value, onChoose, yes, no }) {
  return (
    <section className="mt-12 rounded-[24px] border border-city-border bg-white p-5 sm:p-6">
      <p className="font-display text-lg font-bold text-city-ink">¿Te sirvió esta nota?</p>
      <div className="mt-3 flex gap-2">
        <button
          type="button"
          disabled={Boolean(value)}
          onClick={() => onChoose('useful')}
          className={`h-11 rounded-full px-5 text-sm font-semibold ring-1 ${
            value === 'useful' ? 'bg-city-ink text-white ring-city-ink' : 'bg-white text-city-ink ring-city-border'
          }`}
        >
          Sí{yes ? ` · ${yes}` : ''}
        </button>
        <button
          type="button"
          disabled={Boolean(value)}
          onClick={() => onChoose('not_useful')}
          className={`h-11 rounded-full px-5 text-sm font-semibold ring-1 ${
            value === 'not_useful' ? 'bg-city-ink text-white ring-city-ink' : 'bg-white text-city-ink ring-city-border'
          }`}
        >
          No{no ? ` · ${no}` : ''}
        </button>
      </div>
    </section>
  )
}
