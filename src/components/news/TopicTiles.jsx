import { Link } from 'react-router-dom'
import { newsListPath } from '../../utils/newsUrls.js'
import { NewsCoverMedia } from './NewsCoverMedia.jsx'
import { NewsIcon } from './NewsIcon.jsx'

export function TopicTiles({ topics = [], onOpenAll, onSelect }) {
  if (!topics.length) return null
  return (
    <section className="nt-topics" aria-labelledby="nt-temas">
      <div className="nt-sec">
        <h2 id="nt-temas">Explorá por tema</h2>
        <button type="button" onClick={onOpenAll} aria-haspopup="dialog">
          Todos los temas <NewsIcon name="arrow" size={16} />
        </button>
      </div>
      <div className="nt-tg">
        {topics.map((topic) => (
          <article key={topic.slug} className="nt-ov nt-ov--topic">
            <Link to={newsListPath({ cat: topic.slug })} className="nt-ov__link" onClick={onSelect}>
              <NewsCoverMedia
                imageUrl={topic.latest.imageUrl}
                focal={topic.latest.coverFocal}
                className="nt-fill"
                imgClassName="nt-zoom"
                sizes="(min-width: 1100px) 314px, 50vw"
              />
              <div className="nt-ov__b">
                <h3>{topic.name}</h3>
                <p className="nt-ov__sum">Último: {topic.latest.title}</p>
              </div>
            </Link>
          </article>
        ))}
      </div>
    </section>
  )
}
