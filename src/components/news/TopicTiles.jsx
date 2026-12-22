export function TopicTiles({ topics, onSelect }) {
  if (!topics.length) return null
  return (
    <section className="mt-12">
      <h2 className="font-display text-2xl font-extrabold text-city-ink">Temas</h2>
      <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
        {topics.map((topic) => (
          <button
            key={topic}
            type="button"
            onClick={() => onSelect(topic)}
            className="rounded-[22px] bg-white px-4 py-5 text-left text-[16px] font-bold text-city-ink shadow-sm ring-1 ring-city-border transition hover:-translate-y-0.5 hover:shadow-md"
          >
            {topic}
          </button>
        ))}
      </div>
    </section>
  )
}
