import { Link } from 'react-router-dom'
import { categoryStyle } from '../../data/newsCategoryStyles.js'
import { formatShortDate } from '../../utils/formatDate.js'
import { newsDetailPath, readingTimeMinutes } from '../../utils/newsUrls.js'
import { NewsCoverMedia } from './NewsCoverMedia.jsx'

function excerptWords(text, maxWords = 22) {
  const value = String(text || '').trim()
  if (!value) return ''
  const words = value.split(/\s+/)
  if (words.length <= maxWords) return value
  return `${words.slice(0, maxWords).join(' ')}…`
}

export function NewsCard({
  news,
  variant = 'grid',
  priority = false,
  className = '',
}) {
  if (!news) return null
  const href = newsDetailPath(news)
  const cat = categoryStyle(news.category)
  const minutes = readingTimeMinutes(news.summary, news.body)
  const alt = news.coverCaption || news.title || ''

  if (variant === 'compact') {
    return (
      <Link
        to={href}
        viewTransition
        className={`group flex gap-3 rounded-2xl p-1 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-city-blue ${className}`}
      >
        <NewsCoverMedia
          imageUrl={news.imageUrl}
          alt={alt}
          className="h-[72px] w-[96px] shrink-0 rounded-xl"
          sizes="96px"
          loading="lazy"
          iconScale="sm"
        />
        <div className="min-w-0 py-0.5">
          <p className="text-[11px] font-semibold uppercase tracking-wide text-city-muted">
            {news.category} · {formatShortDate(news.publishedAt)}
          </p>
          <h3 className="mt-0.5 line-clamp-2 text-[15px] font-bold leading-snug text-city-ink group-hover:underline">
            {news.title}
          </h3>
        </div>
      </Link>
    )
  }

  const featured = variant === 'featured'
  const medium = variant === 'medium'

  return (
    <Link
      to={href}
      viewTransition
      style={{ viewTransitionName: `news-cover-${news.id}` }}
      className={`group relative flex h-full flex-col overflow-hidden rounded-[24px] bg-city-ink text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-city-blue ${className}`}
    >
      <NewsCoverMedia
        imageUrl={news.imageUrl}
        alt={alt}
        className={
          featured
            ? 'h-[440px] w-full sm:h-[520px] lg:h-full lg:min-h-[520px]'
            : medium
              ? 'h-[210px] w-full sm:h-[240px]'
              : 'aspect-video w-full'
        }
        sizes={featured ? '(min-width: 1024px) 66vw, 100vw' : '(min-width: 1024px) 33vw, 100vw'}
        loading={priority ? 'eager' : 'lazy'}
        iconScale={featured ? 'lg' : 'md'}
        gravity={news.coverFocal || 'auto'}
      />
      <div className="pointer-events-none absolute inset-0 bg-linear-to-t from-black/80 via-black/25 to-transparent" />
      <div className={`relative mt-auto p-4 ${featured ? 'sm:p-7' : 'sm:p-5'}`}>
        <span className={`inline-flex rounded-full px-2.5 py-0.5 text-[11px] font-bold ${cat.badge}`}>
          {cat.label}
        </span>
        <h2
          className={`mt-2 font-display font-extrabold leading-tight ${
            featured ? 'text-[28px] sm:text-[36px]' : 'text-[18px] sm:text-[20px]'
          }`}
        >
          {news.title}
        </h2>
        {featured || variant === 'grid' ? (
          <p className={`mt-2 text-white/80 ${featured ? 'max-w-2xl text-[15px]' : 'line-clamp-2 text-[13px]'}`}>
            {excerptWords(news.summary, featured ? 28 : 16)}
          </p>
        ) : null}
        <p className="mt-3 text-[12px] font-medium text-white/70">
          {formatShortDate(news.publishedAt)} · {minutes} min
        </p>
      </div>
    </Link>
  )
}
