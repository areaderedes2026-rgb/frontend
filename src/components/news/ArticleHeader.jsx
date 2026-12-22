import { formatDate } from '../../utils/formatDate.js'
import { readingTimeMinutes } from '../../utils/newsUrls.js'
import { categoryStyle } from '../../data/newsCategoryStyles.js'

export function ArticleHeader({ news }) {
  const cat = categoryStyle(news.category)
  const minutes = readingTimeMinutes(news.summary, news.body, news.highlightText)
  const byline = news.byline || news.createdByUser?.fullName || 'Municipalidad de Trancas'
  return (
    <header className="mx-auto max-w-4xl">
      <span className={`inline-flex rounded-full px-3 py-1 text-[12px] font-bold ${cat.badge}`}>
        {cat.label}
      </span>
      <h1 className="mt-4 font-display text-[34px] font-extrabold leading-[1.08] tracking-tight text-city-ink sm:text-[48px] lg:text-[60px]">
        {news.title}
      </h1>
      {news.summary ? (
        <p className="mt-4 max-w-3xl text-[18px] leading-relaxed text-city-muted">{news.summary}</p>
      ) : null}
      <p className="mt-5 text-sm text-city-muted">
        <span className="font-semibold text-city-ink">{byline}</span>
        <span className="mx-2">·</span>
        <time dateTime={news.publishedAt}>{formatDate(news.publishedAt)}</time>
        <span className="mx-2">·</span>
        {minutes} min de lectura
      </p>
    </header>
  )
}
