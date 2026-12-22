import { Link } from 'react-router-dom'
import { formatNewsDateTime } from '../../utils/formatDate.js'
import { newsListPath, readingTimeMinutes } from '../../utils/newsUrls.js'
import { NewsLabel } from './NewsLabel.jsx'
import { ShareButtons } from './ShareButtons.jsx'

export function NewsTags({ tags = [] }) {
  return tags.map((tag) => (
    <Link key={tag.slug} to={newsListPath({ cat: tag.slug })} className="nt-tag">
      #{tag.name}
    </Link>
  ))
}

export function ArticleHeader({ news, partial, onShare }) {
  const minutes = news.minutes || readingTimeMinutes(news.summary, news.body, news.highlightText)
  const byline = news.byline || news.createdByUser?.fullName || 'Municipalidad de Trancas'
  const categoryPath = newsListPath({ cat: news.categorySlug })
  return (
    <header className="nt-ah">
      <nav aria-label="Migas de pan" className="nt-crumb">
        <Link to="/">Inicio</Link>
        <span aria-hidden="true">/</span>
        <Link to="/noticias">Noticias</Link>
        {news.category ? (
          <>
            <span aria-hidden="true">/</span>
            <b>{news.category}</b>
          </>
        ) : null}
      </nav>
      <div className="nt-tags">
        {news.categorySlug ? (
          <Link to={categoryPath} className="nt-tags__cat">
            <NewsLabel category={news.category} />
          </Link>
        ) : (
          <NewsLabel category={news.category} />
        )}
        <NewsTags tags={news.tags} />
      </div>
      <h1>{news.title}</h1>
      {news.summary ? <p className="nt-bj">{news.summary}</p> : null}
      <div className="nt-by">
        <div className="nt-au">
          <img src="/favicon.png?v=2" alt="" width="44" height="44" />
          <div>
            {/* La firma llega con la nota completa; hasta entonces se reserva el lugar. */}
            <b>{partial ? '\u00a0' : byline}</b>
            <p className="nt-meta">
              <time dateTime={news.publishedAt}>{formatNewsDateTime(news.publishedAt)}</time>
              <span className="nt-dot" />
              <span>{minutes} min de lectura</span>
            </p>
          </div>
        </div>
        <div className="nt-shr" role="group" aria-label="Compartir esta nota">
          <ShareButtons onShare={onShare} channels={['whatsapp', 'facebook', 'twitter', 'copy_link', 'native']} />
        </div>
      </div>
    </header>
  )
}
