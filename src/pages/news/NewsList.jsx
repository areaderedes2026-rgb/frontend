import { useEffect, useMemo, useRef, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { Container } from '../../components/ui/Container.jsx'
import { useNewsList } from '../../hooks/useNewsList.js'
import { fetchNewsStories } from '../../services/newsService.js'
import { NewsStories } from '../../components/city/NewsStories.jsx'
import { NewsHeader } from '../../components/news/NewsHeader.jsx'
import { NewsSearch } from '../../components/news/NewsSearch.jsx'
import { NewsFilterBar } from '../../components/news/NewsFilterBar.jsx'
import { FeaturedNews } from '../../components/news/FeaturedNews.jsx'
import { NewsCard } from '../../components/news/NewsCard.jsx'
import { MostRead } from '../../components/news/MostRead.jsx'
import { ArchiveFilter } from '../../components/news/ArchiveFilter.jsx'
import { TopicTiles } from '../../components/news/TopicTiles.jsx'
import { NewsListSkeleton } from '../../components/news/NewsSkeletons.jsx'
import { principalNamesFromNews } from '../../data/newsTaxonomy.js'
import { foldCategory } from '../../data/newsCategoryStyles.js'
import { MUNICIPAL_WHATSAPP } from '../../utils/constants.js'
import { newsListPath } from '../../utils/newsUrls.js'

const PAGE_SIZE = 9

function normalize(text) {
  return String(text || '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
}

function monthKey(iso) {
  const d = new Date(iso)
  if (Number.isNaN(d.getTime())) return ''
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`
}

function monthLabel(key) {
  const [y, m] = key.split('-').map(Number)
  const d = new Date(y, m - 1, 1)
  return d.toLocaleDateString('es-AR', { month: 'long', year: 'numeric' })
}

export function NewsList() {
  const { items, loading, error } = useNewsList()
  const [params, setParams] = useSearchParams()
  const [searchOpen, setSearchOpen] = useState(false)
  const [stories, setStories] = useState([])
  const searchFocusRef = useRef(false)

  const q = params.get('q') || ''
  const cat = params.get('cat') || ''
  const mes = params.get('mes') || ''
  const orden = params.get('orden') || 'recent'
  const page = Math.max(1, Number(params.get('p') || 1))

  function patchParams(next) {
    const merged = {
      q,
      cat,
      mes,
      orden,
      p: 1,
      ...next,
    }
    setParams(
      Object.fromEntries(
        Object.entries({
          q: merged.q,
          cat: merged.cat,
          mes: merged.mes,
          orden: merged.orden !== 'recent' ? merged.orden : '',
          p: merged.p > 1 ? String(merged.p) : '',
        }).filter(([, v]) => v),
      ),
      { replace: true },
    )
  }

  useEffect(() => {
    function onKey(e) {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault()
        setSearchOpen(true)
        searchFocusRef.current = true
      }
      if (e.key === 'Escape') setSearchOpen(false)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  useEffect(() => {
    let cancelled = false
    fetchNewsStories()
      .then((data) => {
        if (!cancelled) setStories(Array.isArray(data) ? data : [])
      })
      .catch(() => {
        if (!cancelled) setStories([])
      })
    return () => {
      cancelled = true
    }
  }, [])

  const categories = useMemo(() => principalNamesFromNews(items), [items])

  const months = useMemo(() => {
    const keys = [...new Set(items.map((n) => monthKey(n.publishedAt)).filter(Boolean))]
    return keys
      .sort((a, b) => (a < b ? 1 : -1))
      .slice(0, 18)
      .map((value) => ({ value, label: monthLabel(value) }))
  }, [items])

  const filtered = useMemo(() => {
    const qn = normalize(q)
    let list = items.filter((n) => {
      if (qn) {
        const hay = normalize(`${n.title} ${n.summary} ${n.category} ${n.body || ''}`)
        if (!hay.includes(qn)) return false
      }
      if (cat && foldCategory(n.category) !== foldCategory(cat)) return false
      if (mes && monthKey(n.publishedAt) !== mes) return false
      return true
    })
    if (orden === 'read') {
      list = [...list].sort((a, b) => Number(b.stats?.views || 0) - Number(a.stats?.views || 0))
    } else {
      list = [...list].sort((a, b) => new Date(b.publishedAt) - new Date(a.publishedAt))
    }
    return list
  }, [items, q, cat, mes, orden])

  const featured = useMemo(() => {
    const marked = filtered.filter((n) => n.featured).slice(0, 3)
    if (marked.length) return marked
    return filtered.slice(0, 3)
  }, [filtered])

  const featuredIds = new Set(featured.map((n) => n.id))
  const rest = filtered.filter((n) => !featuredIds.has(n.id))
  const visible = rest.slice(0, page * PAGE_SIZE)
  const hasMore = visible.length < rest.length

  const mostRead = useMemo(() => {
    const cutoff = Date.now() - 30 * 24 * 60 * 60 * 1000
    return [...items]
      .filter((n) => new Date(n.publishedAt).getTime() >= cutoff)
      .sort((a, b) => Number(b.stats?.views || 0) - Number(a.stats?.views || 0))
      .slice(0, 5)
  }, [items])

  const waHref = `https://wa.me/${MUNICIPAL_WHATSAPP.phone}`

  return (
    <div className="bg-[#F4F6F0] pb-16 pt-8 sm:pt-10">
      <Container>
        {loading ? (
          <NewsListSkeleton />
        ) : error ? (
          <p className="rounded-2xl border border-red-200 bg-white px-4 py-3 text-sm text-red-800" role="alert">
            {error}
          </p>
        ) : (
          <>
            <NewsHeader onSearchClick={() => setSearchOpen(true)} />
            <NewsSearch
              open={searchOpen}
              value={q}
              onChange={(value) => patchParams({ q: value })}
              onClose={() => setSearchOpen(false)}
            />
            <NewsFilterBar
              categories={categories}
              category={cat}
              onCategory={(value) => patchParams({ cat: value })}
              month={mes}
              months={months}
              onMonth={(value) => patchParams({ mes: value })}
              order={orden}
              onOrder={(value) => patchParams({ orden: value })}
            />

            {stories.length ? (
              <div className="mt-6">
                <NewsStories groups={stories} />
              </div>
            ) : null}

            <div className="mt-8">
              <FeaturedNews items={featured} />
            </div>

            <div className="mt-10 grid gap-8 lg:grid-cols-[minmax(0,1fr)_280px]">
              <div>
                {q || cat || mes ? (
                  <p className="mb-4 text-sm text-city-muted">
                    {filtered.length} {filtered.length === 1 ? 'nota' : 'notas'}
                    {q ? ` para “${q}”` : ''}
                  </p>
                ) : null}
                <div className="hidden grid-cols-1 gap-5 sm:grid sm:grid-cols-2 lg:grid-cols-3">
                  {visible.map((n) => (
                    <NewsCard key={n.id} news={n} variant="grid" />
                  ))}
                </div>
                <div className="grid gap-2 sm:hidden">
                  {visible.map((n) => (
                    <NewsCard key={n.id} news={n} variant="compact" />
                  ))}
                </div>
                {hasMore ? (
                  <div className="mt-8 flex justify-center">
                    <button
                      type="button"
                      onClick={() => patchParams({ p: page + 1 })}
                      className="h-12 rounded-full bg-city-ink px-6 text-sm font-semibold text-white"
                    >
                      Cargar más
                    </button>
                  </div>
                ) : null}
                {!filtered.length ? (
                  <p className="rounded-[24px] border border-dashed border-city-border bg-white p-8 text-center text-city-muted">
                    No hay notas con esos filtros.
                  </p>
                ) : null}
              </div>
              <div className="space-y-4">
                <MostRead items={mostRead} />
                <ArchiveFilter months={months} value={mes} onChange={(value) => patchParams({ mes: value })} />
                <a
                  href={waHref}
                  target="_blank"
                  rel="noreferrer"
                  className="block rounded-[24px] bg-city-ink p-5 text-white"
                >
                  <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-white/55">WhatsApp</p>
                  <p className="mt-2 font-display text-lg font-bold">Escribinos al municipio</p>
                  <p className="mt-1 text-sm text-white/70">{MUNICIPAL_WHATSAPP.display}</p>
                </a>
              </div>
            </div>

            <TopicTiles
              topics={categories}
              onSelect={(topic) => {
                patchParams({ cat: topic })
                window.scrollTo({ top: 0, behavior: 'smooth' })
              }}
            />
            <p className="sr-only">{newsListPath({ q, cat, mes, orden, p: page })}</p>
          </>
        )}
      </Container>
    </div>
  )
}
