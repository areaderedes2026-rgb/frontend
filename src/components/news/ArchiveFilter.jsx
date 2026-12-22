import { periodLabel } from '../../utils/newsPeriods.js'

/** Meses del año más reciente y, para los anteriores, un botón por año. */
function periodsFrom(archive) {
  const year = archive[0]?.value.slice(0, 4)
  const months = archive.filter((m) => m.value.startsWith(year)).map((m) => m.value)
  const years = [...new Set(archive.map((m) => m.value.slice(0, 4)))].filter((y) => y !== year)
  return [...months, ...years]
}

export function ArchiveChips({ archive, value, onChange }) {
  return (
    <div className="nt-months">
      {periodsFrom(archive).map((period) => (
        <button
          key={period}
          type="button"
          aria-pressed={value === period}
          aria-label={periodLabel(period, { withYear: true })}
          onClick={() => onChange(value === period ? '' : period)}
        >
          {periodLabel(period)}
        </button>
      ))}
    </div>
  )
}

export function ArchiveFilter({ archive = [], value, onChange }) {
  if (!archive.length) return null
  return (
    <section className="nt-c nt-box nt-only-d" aria-labelledby="nt-archivo">
      <h2 id="nt-archivo">Archivo</h2>
      <ArchiveChips archive={archive} value={value} onChange={onChange} />
    </section>
  )
}
