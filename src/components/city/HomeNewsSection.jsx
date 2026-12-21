import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { foldCategory } from '../../data/newsCategoryStyles.js'
import {
  isPrincipalCategoryName,
  principalNamesFromNews,
} from '../../data/newsTaxonomy.js'
import { fetchNewsStories } from '../../services/newsService.js'
import { ROUTES } from '../../utils/constants.js'
import { Container } from '../ui/Container.jsx'
import { CategoryChips } from './CategoryChips.jsx'
import { FeaturedNewsCard } from './FeaturedNewsCard.jsx'
import { NewsListItem } from './NewsListItem.jsx'
import { NewsStories } from './NewsStories.jsx'
import { SectionHeader } from './SectionHeader.jsx'

function byDate(a, b) {
  return new Date(b.publishedAt || 0) - new Date(a.publishedAt || 0)
}

export function HomeNewsSection({ news = [], loading = false }) {
  const [filter, setFilter] = useState('all')
  const [storyGroups, setStoryGroups] = useState([])
  const sorted = useMemo(() => [...news].sort(byDate), [news])

  const categoryNames = useMemo(() => principalNamesFromNews(sorted), [sorted])

  const filtered = useMemo(() => {
    if (filter === 'all') return sorted
    const key = foldCategory(filter)
    return sorted.filter((item) => foldCategory(item.category) === key)
  }, [filter, sorted])

  const featured = filtered.find((item) => item.featured) || filtered[0] || null
  const list = filtered.filter((item) => item.id !== featured?.id).slice(0, 4)

  const fallbackStories = useMemo(() => {
    const map = new Map()
    for (const item of sorted) {
      const name = String(item.category || '').trim()
      if (!isPrincipalCategoryName(name)) continue
      if (!map.has(name)) map.set(name, [])
      map.get(name).push(item)
    }
    return categoryNames.map((name) => ({
      id: `fallback-${name}`,
      name,
      title: name.slice(0, 12),
      items: (map.get(name) || []).slice(0, 5),
    }))
  }, [sorted, categoryNames])

  useEffect(() => {
    let cancelled = false
    fetchNewsStories()
      .then((items) => {
        if (!cancelled) setStoryGroups(Array.isArray(items) ? items : [])
      })
      .catch(() => {
        if (!cancelled) setStoryGroups([])
      })
    return () => {
      cancelled = true
    }
  }, [])

  const stories = storyGroups.length ? storyGroups : fallbackStories

  if (loading && !sorted.length) {
    return (
      <section id="noticias" className="scroll-mt-28 bg-city-bg py-12 sm:py-16 lg:py-20">
        <Container>
          <div className="h-12 w-64 rounded-xl bg-[#EEF0EA]" />
          <div className="mt-8 grid gap-[18px] min-[1200px]:grid-cols-[1.6fr_1fr]">
            <div className="city-media-skeleton h-[430px] rounded-[24px] min-[1200px]:h-[560px]" />
            <div className="grid gap-3">
              {[0, 1, 2, 3].map((i) => (
                <div key={i} className="city-media-skeleton h-[104px] rounded-[22px]" />
              ))}
            </div>
          </div>
        </Container>
      </section>
    )
  }

  if (!sorted.length) return null

  return (
    <section
      id="noticias"
      className="scroll-mt-28 bg-city-bg py-12 sm:py-16 lg:py-20"
      aria-labelledby="titulo-noticias-inicio"
    >
      <Container>
        <SectionHeader
          title="Lo que pasa"
          highlight="en Trancas."
          titleId="titulo-noticias-inicio"
          actionWide
          showActionOnMobile={false}
          action={
            <CategoryChips
              className="justify-end"
              categories={categoryNames}
              value={filter}
              onChange={setFilter}
            />
          }
        />
      </Container>

      <div className="mt-5 min-[1200px]:hidden">
        <div className="pl-4 sm:pl-6 lg:pl-8 xl:pl-10">
          <CategoryChips categories={categoryNames} value={filter} onChange={setFilter} />
        </div>
      </div>

      {stories.length ? (
        <Container className="mt-6 min-[768px]:mt-8">
          <div className="-mr-4 sm:-mr-6 lg:mr-0">
            <NewsStories groups={stories} />
          </div>
        </Container>
      ) : null}

      <Container className="mt-6 min-[768px]:mt-8">
        <div
          key={filter}
          className="grid gap-[18px] min-[1200px]:grid-cols-[1.6fr_1fr] motion-safe:transition-opacity"
        >
          {featured ? (
            <FeaturedNewsCard
              news={featured}
              className="h-[430px] min-[768px]:h-[460px] min-[1200px]:h-[560px]"
            />
          ) : (
            <p className="rounded-[28px] border border-dashed border-city-border bg-white p-6 text-sm text-city-muted">
              Todavía no hay notas publicadas.
            </p>
          )}
          <div className="grid gap-3 min-[768px]:grid-cols-2 min-[1200px]:grid-cols-1 min-[1200px]:content-start">
            {list.map((item) => (
              <NewsListItem key={item.id} news={item} />
            ))}
          </div>
        </div>
        <div className="mt-6 flex min-[1200px]:justify-end">
          <Link
            to={ROUTES.news}
            className="inline-flex h-12 w-full items-center justify-center rounded-full bg-city-ink px-5 text-sm font-semibold text-white min-[1200px]:w-auto"
          >
            Ver todas las noticias →
          </Link>
        </div>
      </Container>
    </section>
  )
}
