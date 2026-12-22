import { Link } from 'react-router-dom'
import { formatNewsDate } from '../../utils/formatDate.js'
import { useNewsLink } from '../../hooks/useNewsLink.js'
import { readingTimeMinutes } from '../../utils/newsUrls.js'
import { NewsCoverMedia } from './NewsCoverMedia.jsx'
import { NewsIcon } from './NewsIcon.jsx'
import { NewsLabel } from './NewsLabel.jsx'
import './noticias.css'

function minutesOf(news) {
  return news.minutes || readingTimeMinutes(news.summary, news.body, news.highlightText)
}

export function NewsDate({ value }) {
  if (!value) return null
  return <time dateTime={value}>{formatNewsDate(value)}</time>
}

/** Tarjeta blanca de la grilla. En celular pasa a fila compacta. */
export function NewsCard({ news, sizes = '(min-width: 1100px) 310px, (min-width: 768px) 46vw, 224px' }) {
  const link = useNewsLink(news)
  return (
    <article className="nt-c nt-card">
      <Link {...link} className="nt-card__link">
        <div className="nt-card__im" data-news-thumb>
          <NewsCoverMedia
            imageUrl={news.imageUrl}
            alt={news.coverCaption || ''}
            focal={news.coverFocal}
            className="nt-fill"
            imgClassName="nt-zoom"
            sizes={sizes}
            iconScale="sm"
          />
          <NewsLabel category={news.category} />
        </div>
        <div className="nt-card__b">
          <p className="nt-meta">
            <NewsDate value={news.publishedAt} />
          </p>
          <h3>{news.title}</h3>
          <p className="nt-card__sum">{news.summary}</p>
          <p className="nt-card__rd">
            <span>
              <NewsIcon name="clock" size={14} /> {minutesOf(news)} min
            </span>
            <b>
              Leer nota <NewsIcon name="arrow" size={15} />
            </b>
          </p>
        </div>
      </Link>
    </article>
  )
}

/** Tarjeta con la foto de fondo: `big` para la destacada principal, `sm` para las dos medianas. */
export function NewsOverlayCard({
  news,
  size = 'sm',
  loading = 'eager',
  sizes = size === 'big'
    ? '(min-width: 1376px) 806px, (min-width: 768px) 60vw, 100vw'
    : '(min-width: 1376px) 488px, (min-width: 768px) 38vw, 50vw',
}) {
  const big = size === 'big'
  const link = useNewsLink(news)
  return (
    <article className={`nt-ov nt-ov--${size}`}>
      <Link {...link} className="nt-ov__link">
        <div className="nt-fill" data-news-thumb>
          <NewsCoverMedia
            imageUrl={news.imageUrl}
            alt={news.coverCaption || ''}
            focal={news.coverFocal}
            className="nt-fill"
            imgClassName="nt-zoom"
            sizes={sizes}
            loading={loading}
            iconScale={big ? 'lg' : 'md'}
          />
        </div>
        <div className="nt-ov__b">
          <NewsLabel category={news.category} solid={big} />
          <h3>{news.title}</h3>
          {big && news.summary ? <p className="nt-ov__sum">{news.summary}</p> : null}
          <p className="nt-meta">
            <NewsDate value={news.publishedAt} />
            <span className="nt-dot" />
            <span>
              {minutesOf(news)} min{big ? ' de lectura' : ''}
            </span>
          </p>
        </div>
      </Link>
    </article>
  )
}
