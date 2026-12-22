import { Link } from 'react-router-dom'
import { useNewsLink } from '../../hooks/useNewsLink.js'
import { NewsDate } from './NewsCard.jsx'
import { NewsCoverMedia } from './NewsCoverMedia.jsx'

function Item({ news }) {
  const link = useNewsLink(news)
  return (
    <li>
      <Link {...link} className="nt-it">
        <div className="nt-it__im" data-news-thumb>
          <NewsCoverMedia imageUrl={news.imageUrl} focal={news.coverFocal} className="nt-fill" sizes="76px" iconScale="sm" />
        </div>
        <div>
          <b>{news.title}</b>
          <small>
            <NewsDate value={news.publishedAt} />
          </small>
        </div>
      </Link>
    </li>
  )
}

export function MoreFromCategory({ category, items = [] }) {
  if (!items.length) return null
  return (
    <section className="nt-c nt-box" aria-labelledby="nt-mas">
      <h2 id="nt-mas">Más de {category}</h2>
      <ul>
        {items.map((news) => (
          <Item key={news.id} news={news} />
        ))}
      </ul>
    </section>
  )
}
