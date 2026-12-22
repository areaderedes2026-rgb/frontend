export function ArticleFeedback({ value, onChoose, yes, no }) {
  return (
    <section className="nt-c nt-useful" aria-labelledby="nt-util">
      <div>
        <h2 id="nt-util">¿Te resultó útil esta información?</h2>
        <p role="status">{value ? '¡Gracias por tu respuesta!' : ''}</p>
      </div>
      <div className="nt-useful__yn">
        {[
          ['useful', 'Sí, me sirvió', yes],
          ['not_useful', 'No', no],
        ].map(([type, label, total]) => (
          <button
            key={type}
            type="button"
            className="nt-chip"
            aria-pressed={value === type}
            disabled={Boolean(value)}
            onClick={() => onChoose(type)}
          >
            {label}
            {total ? <small>{total}</small> : null}
          </button>
        ))}
      </div>
    </section>
  )
}
