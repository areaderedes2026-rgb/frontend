import { Link } from 'react-router-dom'
import { newsDetailPath } from '../../utils/newsUrls.js'
import { NewsCoverMedia } from './NewsCoverMedia.jsx'
import { NewsIcon } from './NewsIcon.jsx'

export function MostRead({ items = [] }) {
  if (!items.length) return null
  return (
    <section className="nt-c nt-box" aria-labelledby="nt-leido">
      <h2 id="nt-leido">
        <NewsIcon name="trend" /> Lo más leído
      </h2>
      <ol>
        {items.map((item, i) => (
          <li key={item.id}>
            <Link to={newsDetailPath(item)} className="nt-mr">
              <span className="nt-mr__n" aria-hidden="true">
                {i + 1}
              </span>
              <b>{item.title}</b>
              <NewsCoverMedia
                imageUrl={item.imageUrl}
                focal={item.coverFocal}
                className="nt-mr__im"
                sizes="64px"
                iconScale="sm"
              />
            </Link>
          </li>
        ))}
      </ol>
    </section>
  )
}
