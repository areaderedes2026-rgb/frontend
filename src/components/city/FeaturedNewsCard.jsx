import { Link } from 'react-router-dom'
import { getResponsiveMediaImage } from '../../utils/imageUrl.js'
import { ROUTES } from '../../utils/constants.js'
import { CategoryBadge } from './CategoryBadge.jsx'

export function FeaturedNewsCard({ news, className = '' }) {
  if (!news) return null
  const media = news.imageUrl
    ? getResponsiveMediaImage(news.imageUrl, {
        widths: [640, 960, 1280, 1600],
        fallbackWidth: 1280,
        sizes: '(min-width: 1200px) 62vw, 100vw',
        gravity: 'north',
      })
    : null

  return (
    <Link
      to={ROUTES.newsDetail(news.id)}
      className={`group relative block overflow-hidden rounded-[24px] bg-city-ink text-white min-[768px]:rounded-[28px] focus:outline-none focus-visible:ring-2 focus-visible:ring-city-blue focus-visible:ring-offset-2 ${className}`}
    >
      {media?.src ? (
        <img
          src={media.src}
          srcSet={media.srcSet || undefined}
          sizes={media.sizes}
          alt=""
          width={1280}
          height={560}
          loading="lazy"
          decoding="async"
          className="absolute inset-0 h-full w-full object-cover object-top transition duration-700 group-hover:scale-[1.03] motion-reduce:transition-none motion-reduce:group-hover:scale-100"
        />
      ) : (
        <div className="absolute inset-0 bg-city-ink" />
      )}
      <div className="absolute inset-0 bg-linear-to-t from-[#071018] via-[#071018]/45 to-transparent" />
      <div className="relative z-10 flex h-full flex-col justify-end p-5 min-[768px]:p-7">
        {news.category ? <CategoryBadge category={news.category} variant="featured" /> : null}
        <h3 className="mt-3 line-clamp-4 max-w-[720px] font-display text-[27px] font-bold leading-[1.08] tracking-[-0.025em] text-white min-[1200px]:text-[42px]">
          {news.title}
        </h3>
        {news.summary ? (
          <p className="mt-2 line-clamp-3 max-w-[720px] text-[14px] leading-relaxed text-[#C9D4E0] min-[768px]:text-[15px]">
            {news.summary}
          </p>
        ) : null}
      </div>
    </Link>
  )
}
