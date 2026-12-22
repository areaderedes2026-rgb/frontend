import { Link } from 'react-router-dom'
import { getResponsiveMediaImage } from '../../utils/imageUrl.js'
import { newsDetailPath } from '../../utils/newsUrls.js'
import { CategoryBadge } from './CategoryBadge.jsx'

export function NewsListItem({ news }) {
  if (!news) return null
  const media = news.imageUrl
    ? getResponsiveMediaImage(news.imageUrl, {
        widths: [208, 260, 320],
        fallbackWidth: 260,
        sizes: '130px',
        gravity: 'north',
      })
    : null

  return (
    <Link
      to={newsDetailPath(news)}
      viewTransition
      className="city-card-lift city-press flex min-h-11 min-w-0 items-center gap-3 rounded-[22px] bg-city-card p-2.5 pr-4 shadow-city-card focus:outline-none focus-visible:ring-2 focus-visible:ring-city-blue"
    >
      {media?.src ? (
        <img
          src={media.src}
          srcSet={media.srcSet || undefined}
          sizes={media.sizes}
          alt=""
          width={130}
          height={104}
          loading="lazy"
          decoding="async"
          className="h-[88px] w-[104px] shrink-0 rounded-[16px] object-cover object-top min-[768px]:h-[104px] min-[768px]:w-[130px] min-[768px]:rounded-[18px]"
        />
      ) : (
        <span className="city-media-skeleton h-[88px] w-[104px] shrink-0 rounded-[16px] min-[768px]:h-[104px] min-[768px]:w-[130px] min-[768px]:rounded-[18px]" />
      )}
      <span className="min-w-0 flex-1 py-1">
        {news.category ? <CategoryBadge category={news.category} size="sm" /> : null}
        <span className="mt-1.5 block line-clamp-3 text-[15px] font-semibold leading-snug tracking-[-0.02em] text-city-ink min-[768px]:text-[17px]">
          {news.title}
        </span>
      </span>
    </Link>
  )
}
