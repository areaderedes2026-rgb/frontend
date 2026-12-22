import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { Container } from '../../components/ui/Container.jsx'
import {
  fetchNewsById,
  fetchNewsList,
  recordNewsInteraction,
} from '../../services/newsService.js'
import { NewsCoverMedia } from '../../components/news/NewsCoverMedia.jsx'
import { NewsDocumentViewer } from '../../components/news/NewsDocumentViewer.jsx'
import { NewsDetailSkeleton } from '../../components/news/NewsSkeletons.jsx'
import { ArticleHeader } from '../../components/news/ArticleHeader.jsx'
import { ShareBar, ShareRail } from '../../components/news/ShareBar.jsx'
import { ArticleBody } from '../../components/news/ArticleBody.jsx'
import { Gallery } from '../../components/news/Gallery.jsx'
import { Lightbox } from '../../components/news/Lightbox.jsx'
import { ArticleFeedback } from '../../components/news/ArticleFeedback.jsx'
import { PrevNext } from '../../components/news/PrevNext.jsx'
import { RelatedNews } from '../../components/news/RelatedNews.jsx'
import { usePageSeo } from '../../hooks/usePageSeo.js'
import { newsDetailPath, parseNewsIdSlug } from '../../utils/newsUrls.js'
import { withCloudinaryTransform } from '../../utils/imageUrl.js'

function trackViewOnce(id) {
  try {
    const key = `news-view:${id}`
    if (sessionStorage.getItem(key)) return false
    sessionStorage.setItem(key, '1')
    return true
  } catch {
    return true
  }
}

export function NewsDetail() {
  const { idSlug } = useParams()
  const parsed = parseNewsIdSlug(idSlug)
  return <NewsDetailContent key={parsed.id} id={parsed.id} expectedSlug={parsed.slug} />
}

function NewsDetailContent({ id, expectedSlug }) {
  const navigate = useNavigate()
  const [item, setItem] = useState(null)
  const [list, setList] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [lightboxIndex, setLightboxIndex] = useState(null)
  const [copied, setCopied] = useState(false)
  const [feedback, setFeedback] = useState('')
  const [progress, setProgress] = useState(0)
  const articleRef = useRef(null)
  const nativeShareAvailable =
    typeof navigator !== 'undefined' && typeof navigator.share === 'function'

  const canonicalPath = item ? newsDetailPath(item) : ''
  const shareUrl =
    typeof window !== 'undefined' && canonicalPath ? `${window.location.origin}${canonicalPath}` : ''

  const newsJsonLd = useMemo(() => {
    if (!item) return undefined
    return {
      '@context': 'https://schema.org',
      '@type': 'NewsArticle',
      headline: item.title,
      datePublished: item.publishedAt,
      description: item.seoDescription || item.summary || undefined,
      image: item.imageUrl || undefined,
      author: {
        '@type': 'Organization',
        name: item.byline || 'Municipalidad de Trancas',
      },
      publisher: {
        '@type': 'GovernmentOrganization',
        name: 'Municipalidad de Trancas',
        logo: {
          '@type': 'ImageObject',
          url: `${typeof window !== 'undefined' ? window.location.origin : ''}/favicon.png?v=2`,
        },
      },
      mainEntityOfPage: shareUrl || undefined,
    }
  }, [item, shareUrl])

  usePageSeo({
    title: item?.seoTitle || (item?.title ? `${item.title} | Municipalidad de Trancas` : undefined),
    description: item?.seoDescription || item?.summary || undefined,
    image: item?.imageUrl
      ? withCloudinaryTransform(item.imageUrl, 'c_fill,w_1200,h_630,f_auto,q_auto') || item.imageUrl
      : undefined,
    jsonLd: newsJsonLd,
  })

  useEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: 'auto' })
  }, [id])

  useEffect(() => {
    let cancelled = false
    Promise.all([fetchNewsById(id), fetchNewsList()])
      .then(([data, all]) => {
        if (cancelled) return
        setItem(data)
        setList(Array.isArray(all) ? all : [])
      })
      .catch((e) => {
        if (!cancelled) setError(e.message || 'Error al cargar')
      })
      .finally(() => {
        if (!cancelled) setLoading(false)
      })
    return () => {
      cancelled = true
    }
  }, [id])

  useEffect(() => {
    if (!item) return
    const canonical = newsDetailPath(item)
    if (item.slug && expectedSlug !== item.slug) {
      navigate(canonical, { replace: true })
    }
  }, [expectedSlug, item, navigate])

  useEffect(() => {
    if (!item?.id) return
    if (!trackViewOnce(item.id)) return
    recordNewsInteraction(item.id, { type: 'view' }).catch(() => {})
  }, [item?.id])

  useEffect(() => {
    function onScroll() {
      const el = articleRef.current
      if (!el) return
      const rect = el.getBoundingClientRect()
      const total = el.offsetHeight - window.innerHeight
      const passed = Math.min(Math.max(-rect.top, 0), Math.max(total, 1))
      setProgress(Math.round((passed / Math.max(total, 1)) * 100))
    }
    window.addEventListener('scroll', onScroll, { passive: true })
    onScroll()
    return () => window.removeEventListener('scroll', onScroll)
  }, [item?.id])

  const galleryItems = useMemo(() => {
    if (Array.isArray(item?.galleryItems) && item.galleryItems.length) return item.galleryItems
    return (item?.galleryUrls || []).map((url) => ({ url, caption: '', credit: '' }))
  }, [item])

  const related = useMemo(() => {
    if (!item) return []
    const byId = new Map(list.map((n) => [String(n.id), n]))
    const picked = (item.relatedIds || []).map((rid) => byId.get(String(rid))).filter(Boolean)
    if (picked.length >= 3) return picked.slice(0, 3)
    const extra = list
      .filter((n) => String(n.id) !== String(item.id) && n.category === item.category)
      .filter((n) => !picked.some((p) => p.id === n.id))
    return [...picked, ...extra].slice(0, 3)
  }, [item, list])

  const ordered = useMemo(
    () => [...list].sort((a, b) => new Date(a.publishedAt) - new Date(b.publishedAt)),
    [list],
  )
  const index = ordered.findIndex((n) => String(n.id) === String(item?.id))
  const prev = index > 0 ? ordered[index - 1] : null
  const next = index >= 0 && index < ordered.length - 1 ? ordered[index + 1] : null

  const share = useCallback(
    async (channel) => {
      if (!item || !shareUrl) return
      const text = item.title
      try {
        if (channel === 'whatsapp') {
          window.open(`https://wa.me/?text=${encodeURIComponent(`${text} ${shareUrl}`)}`, '_blank', 'noopener')
        } else if (channel === 'facebook') {
          window.open(
            `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(shareUrl)}`,
            '_blank',
            'noopener',
          )
        } else if (channel === 'twitter') {
          window.open(
            `https://twitter.com/intent/tweet?text=${encodeURIComponent(text)}&url=${encodeURIComponent(shareUrl)}`,
            '_blank',
            'noopener',
          )
        } else if (channel === 'copy_link') {
          await navigator.clipboard.writeText(shareUrl)
          setCopied(true)
          window.setTimeout(() => setCopied(false), 2000)
        } else if (channel === 'native' && navigator.share) {
          await navigator.share({ title: text, text, url: shareUrl })
        }
        recordNewsInteraction(item.id, { type: 'share', channel }).catch(() => {})
      } catch {
        // usuario canceló
      }
    },
    [item, shareUrl],
  )

  function handleFeedback(type) {
    if (!item || feedback) return
    setFeedback(type)
    try {
      sessionStorage.setItem(`news-feedback:${item.id}`, type)
    } catch {
      // ignore
    }
    recordNewsInteraction(item.id, { type }).catch(() => {})
  }

  useEffect(() => {
    if (!item?.id) return
    try {
      const saved = sessionStorage.getItem(`news-feedback:${item.id}`)
      if (saved) setFeedback(saved)
    } catch {
      // ignore
    }
  }, [item?.id])

  if (loading) {
    return (
      <div className="bg-[#F4F6F0] py-10">
        <Container>
          <NewsDetailSkeleton />
        </Container>
      </div>
    )
  }

  if (error || !item) {
    return (
      <div className="bg-[#F4F6F0] py-16">
        <Container>
          <div className="mx-auto max-w-lg rounded-[24px] bg-white p-8 text-center shadow-sm">
            <p className="font-display text-xl font-bold text-city-ink">No encontramos esa nota</p>
            <Link to="/noticias" className="mt-5 inline-flex h-11 items-center rounded-full bg-city-ink px-5 text-sm font-semibold text-white">
              Volver a noticias
            </Link>
          </div>
        </Container>
      </div>
    )
  }

  return (
    <div className="relative bg-[#F4F6F0] pb-16 pt-6" ref={articleRef}>
      <div className="sticky top-0 z-40 h-1 bg-transparent">
        <div className="h-full bg-city-blue transition-[width] duration-150" style={{ width: `${progress}%` }} />
      </div>
      <Container>
        <p className="mb-6 text-sm">
          <Link to="/noticias" className="font-semibold text-city-blue hover:underline">
            ← Noticias
          </Link>
        </p>
        <ArticleHeader news={item} />
        <ShareBar onShare={share} copied={copied} nativeAvailable={nativeShareAvailable} />

        <div className="mt-2 grid gap-6 lg:grid-cols-[56px_minmax(0,1fr)]">
          <ShareRail onShare={share} copied={copied} nativeAvailable={nativeShareAvailable} />
          <div>
            <figure
              className="overflow-hidden rounded-[24px]"
              style={{ viewTransitionName: `news-cover-${item.id}` }}
            >
              <NewsCoverMedia
                imageUrl={item.imageUrl}
                alt={item.coverCaption || item.title}
                className="h-[320px] w-full sm:h-[480px] lg:h-[640px]"
                sizes="(min-width: 1024px) 900px, 100vw"
                loading="eager"
                iconScale="lg"
                gravity={item.coverFocal || 'auto'}
              />
              {item.coverCaption || item.coverCredit ? (
                <figcaption className="bg-white px-4 py-3 text-sm text-city-muted">
                  {item.coverCaption}
                  {item.coverCredit ? <span> · {item.coverCredit}</span> : null}
                </figcaption>
              ) : null}
            </figure>

            <div className="mt-10">
              <ArticleBody body={item.body} highlightText={item.highlightText} />
            </div>

            <NewsDocumentViewer attachments={item.attachments} />

            <Gallery
              items={galleryItems}
              onOpen={(i) => setLightboxIndex(i)}
            />
            <Lightbox
              items={galleryItems}
              index={lightboxIndex}
              onClose={() => setLightboxIndex(null)}
              onPrev={() =>
                setLightboxIndex((i) =>
                  i == null ? i : (i + galleryItems.length - 1) % galleryItems.length,
                )
              }
              onNext={() =>
                setLightboxIndex((i) => (i == null ? i : (i + 1) % galleryItems.length))
              }
            />

            <ArticleFeedback
              value={feedback}
              onChoose={handleFeedback}
              yes={item.stats?.usefulYes}
              no={item.stats?.usefulNo}
            />
            <PrevNext prev={prev} next={next} />
            <RelatedNews items={related} />
          </div>
        </div>
      </Container>
    </div>
  )
}
