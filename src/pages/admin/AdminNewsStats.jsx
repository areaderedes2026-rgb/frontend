import { useState } from 'react'
import { Link } from 'react-router-dom'
import { NewsAdminPage } from '../../components/admin/news/NewsAdminPage.jsx'
import { useLoaded } from '../../hooks/useLoaded.js'
import { fetchAdminNews, fetchNewsStatsOverview } from '../../services/newsService.js'
import { ROUTES } from '../../utils/constants.js'
import { formatNewsDate } from '../../utils/formatDate.js'
import { fold } from '../../utils/newsEditorState.js'

const PAGE = 25
const CHANNELS = [
  ['total_whatsapp', 'WhatsApp'],
  ['total_facebook', 'Facebook'],
  ['total_twitter', 'X'],
  ['total_instagram', 'Instagram'],
  ['total_copy_link', 'Enlace copiado'],
  ['total_native', 'Otras apps del celular'],
]
const COLUMNS = [
  ['views', 'Lecturas'],
  ['recent', 'Recientes'],
  ['shares', 'Compartidas'],
  ['usefulYes', 'Les sirvió'],
  ['usefulNo', 'No les sirvió'],
]
const number = (value) => Number(value || 0).toLocaleString('es-AR')

async function loadStats() {
  const [overview, news] = await Promise.all([fetchNewsStatsOverview(), fetchAdminNews()])
  return {
    ...overview,
    items: news
      .filter((item) => item.status === 'published')
      .map((item) => ({ ...item, recent: overview.recent.byNews[item.id] || 0 })),
  }
}

export function AdminNewsStats() {
  const { data, loading, error } = useLoaded(loadStats)
  return (
    <NewsAdminPage loading={loading} error={error}>
      {data ? <Stats {...data} /> : null}
    </NewsAdminPage>
  )
}

function Stats({ totals, recent, items }) {
  const [sort, setSort] = useState('views')
  const [query, setQuery] = useState('')
  const [visible, setVisible] = useState(PAGE)
  const channels = CHANNELS.map(([key, label]) => ({ label, value: Number(totals[key] || 0) }))
    .filter((c) => c.value > 0)
    .sort((a, b) => b.value - a.value)
  const votes = Number(totals.total_useful_yes) + Number(totals.total_useful_no)
  const rows = items
    .filter((item) => fold(`${item.title} ${item.category}`).includes(fold(query)))
    .sort((a, b) => b[sort] - a[sort])
  const since = formatNewsDate(`${recent.since}T12:00:00-03:00`)

  return (
    <div className="na-stack">
      <dl className="na-stats">
        {[
          ['Lecturas', number(totals.total_views)],
          ['Compartidas', number(totals.total_shares)],
          ['Notas publicadas', number(items.length)],
          ['Les sirvió', votes ? `${Math.round((Number(totals.total_useful_yes) / votes) * 100)}%` : '—', votes ? `de ${number(votes)} respuestas` : 'sin respuestas todavía'],
        ].map(([label, value, note]) => (
          <div key={label} className="na-card">
            <dt>{label}</dt>
            <dd>{value}</dd>
            {note ? <small>{note}</small> : null}
          </div>
        ))}
      </dl>

      {channels.length ? (
        <section className="na-card">
          <h2>Por dónde se comparten</h2>
          <ul className="na-bars">
            {channels.map((c) => (
              <li key={c.label}>
                <p>
                  {c.label} <b>{number(c.value)}</b>
                </p>
                <span style={{ width: `${(c.value / channels[0].value) * 100}%` }} />
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      <section className="na-card">
        <div className="na-toolbar">
          <h2>Nota por nota</h2>
          <input
            type="search"
            className="na-input"
            style={{ maxWidth: 320 }}
            aria-label="Buscar una nota"
            placeholder="Buscar una nota"
            value={query}
            onChange={(event) => {
              setQuery(event.target.value)
              setVisible(PAGE)
            }}
          />
        </div>
        <p className="na-hint">Cuenta una lectura por visita. Recientes: últimos 30 días, con registro desde el {since}.</p>
        {rows.length ? (
          <table className="na-table">
            <thead>
              <tr>
                <th scope="col">Nota</th>
                {COLUMNS.map(([key, label], i) => (
                  <th
                    key={key}
                    scope="col"
                    className={i > 1 ? 'na-hide-m' : undefined}
                    aria-sort={sort === key ? 'descending' : undefined}
                  >
                    <button type="button" onClick={() => setSort(key)}>
                      {label}
                    </button>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {rows.slice(0, visible).map((item) => (
                <tr key={item.id}>
                  <td>
                    <Link to={ROUTES.adminNewsEdit(item.id)} className="na-clamp">
                      {item.title}
                    </Link>
                    <small>
                      {item.category} · {formatNewsDate(item.publishedAt)}
                    </small>
                  </td>
                  {COLUMNS.map(([key], i) => (
                    <td key={key} className={i > 1 ? 'na-hide-m' : undefined}>
                      {number(item[key])}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        ) : (
          <p>Ninguna nota coincide.</p>
        )}
        {rows.length > visible ? (
          <div className="na-more-btn">
            <button type="button" className="na-btn" onClick={() => setVisible((n) => n + PAGE)}>
              Mostrar más
            </button>
          </div>
        ) : null}
      </section>
    </div>
  )
}
