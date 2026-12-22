import { NewsCoverMedia } from './NewsCoverMedia.jsx'
import { NewsIcon } from './NewsIcon.jsx'

export function ArticleCover({ news }) {
  const caption = [news.coverCaption, news.coverCredit ? `Foto: ${news.coverCredit}` : ''].filter(Boolean).join(' · ')
  return (
    <figure className="nt-coverwrap">
      <div className="nt-cover" data-news-cover={news.id}>
        <NewsCoverMedia
          imageUrl={news.imageUrl}
          alt={news.coverCaption || ''}
          className="nt-fill"
          sizes="(min-width: 1376px) 1312px, 100vw"
          loading="eager"
          iconScale="lg"
          focal={news.coverFocal}
        />
      </div>
      {caption ? (
        <figcaption className="nt-cap">
          <NewsIcon name="photo" size={15} />
          {caption}
        </figcaption>
      ) : null}
    </figure>
  )
}
