import { Link } from 'react-router-dom'
import { useNewsLink } from '../../hooks/useNewsLink.js'
import { NewsCoverMedia } from './NewsCoverMedia.jsx'
import { NewsIcon } from './NewsIcon.jsx'

function NeighborLink({ news, next }) {
  const link = useNewsLink(news)
  return (
    <Link {...link} rel={next ? 'next' : 'prev'} className={`nt-c nt-pn__a ${next ? 'nt-pn__a--next' : ''}`}>
      <div className="nt-pn__im" data-news-thumb>
        <NewsCoverMedia imageUrl={news.imageUrl} focal={news.coverFocal} className="nt-fill" sizes="84px" iconScale="sm" />
      </div>
      <div>
        <small>
          {next ? null : <NewsIcon name="left" size={14} />}
          {next ? 'Siguiente' : 'Anterior'}
          {next ? <NewsIcon name="arrow" size={14} /> : null}
        </small>
        <b>{news.title}</b>
      </div>
    </Link>
  )
}

export function PrevNext({ previous, next }) {
  if (!previous && !next) return null
  return (
    <nav className="nt-pn" aria-label="Otras notas">
      {previous ? <NeighborLink news={previous} /> : <span />}
      {next ? <NeighborLink news={next} next /> : null}
    </nav>
  )
}
