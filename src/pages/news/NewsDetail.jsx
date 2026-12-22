import { useCallback, useEffect, useMemo, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { ArticleBody } from '../../components/news/ArticleBody.jsx'
import { ArticleFeedback } from '../../components/news/ArticleFeedback.jsx'
import { ArticleHeader, NewsTags } from '../../components/news/ArticleHeader.jsx'
import { Gallery } from '../../components/news/Gallery.jsx'
import { Lightbox } from '../../components/news/Lightbox.jsx'
import { MoreFromCategory } from '../../components/news/MoreFromCategory.jsx'
import { NewsCoverMedia } from '../../components/news/NewsCoverMedia.jsx'
import { NewsDocumentViewer } from '../../components/news/NewsDocumentViewer.jsx'
import { NewsIcon } from '../../components/news/NewsIcon.jsx'
import { ArticleBodySkeleton, NewsDetailSkeleton } from '../../components/news/NewsSkeletons.jsx'
import { PrevNext } from '../../components/news/PrevNext.jsx'
import { RelatedNews } from '../../components/news/RelatedNews.jsx'
import { ShareButtons } from '../../components/news/ShareButtons.jsx'
import { WhatsappCard } from '../../components/news/WhatsappCard.jsx'
import { useNewsArticle } from '../../hooks/useNewsArticle.js'
import { usePageSeo } from '../../hooks/usePageSeo.js'
import { useScrollMemory } from '../../hooks/useScrollMemory.js'
import { recordNewsInteraction } from '../../services/newsService.js'
import { withCloudinaryTransform } from '../../utils/imageUrl.js'
import { newsDetailPath, parseNewsIdSlug } from '../../utils/newsUrls.js'
import '../../components/news/noticias.css'

const SITE_NAME = 'Municipalidad de Trancas'

function readStorage(storage, key) {
  try {
    return window[storage].getItem(key) || ''
  } catch {
    return ''
  }
}

function writeStorage(storage, key, value) {
  try {
    window[storage].setItem(key, value)
  } catch {
    // Navegación privada: se sigue sin recordar.
  }
}

function useCountView(id) {
  useEffect(() => {
    if (!id) return
    const key = `news-view:${id}`
    if (readStorage('sessionStorage', key)) return
    writeStorage('sessionStorage', key, '1')
    recordNewsInteraction(id, { type: 'view' }).catch(() => {})
  }, [id])
}

function useArticleSeo(item) {
  const jsonLd = useMemo(() => {
    if (!item) return undefined
    return {
      '@context': 'https://schema.org',
      '@type': 'NewsArticle',
      headline: item.title,
      datePublished: item.publishedAt,
      dateModified: item.updatedAt,
      description: item.seoDescription || item.summary || undefined,
      image: item.imageUrl || undefined,
      author: { '@type': 'Organization', name: item.byline || SITE_NAME },
      publisher: {
        '@type': 'GovernmentOrganization',
        name: SITE_NAME,
        logo: { '@type': 'ImageObject', url: `${window.location.origin}/favicon.png?v=2` },
      },
      mainEntityOfPage: `${window.location.origin}${newsDetailPath(item)}`,
    }
  }, [item])

  usePageSeo({
    title: item ? item.seoTitle || `${item.title} | ${SITE_NAME}` : undefined,
    description: item?.seoDescription || item?.summary || undefined,
    image: item?.imageUrl
      ? withCloudinaryTransform(item.imageUrl, 'c_fill,w_1200,h_630,f_auto,q_auto')
      : undefined,
    jsonLd,
  })
}

function Notice({ title, text, children }) {
  return (
    <div className="nt">
      <div className="nt-w">
        <div className="nt-c nt-empty nt-empty--page">
          <h1>{title}</h1>
          <p>{text}</p>
          {children}
        </div>
      </div>
    </div>
  )
}

export function NewsDetail() {
  const { idSlug } = useParams()
  const { id, slug } = parseNewsIdSlug(idSlug)
  return <NewsArticle key={id} id={id} slug={slug} />
}

function NewsArticle({ id, slug }) {
  const { item, card, context, status, retry } = useNewsArticle(id)
  const [photo, setPhoto] = useState(null)
  const [notice, setNotice] = useState('')
  const [votes, setVotes] = useState(null)
  const [feedback, setFeedback] = useState(() => readStorage('localStorage', `news-feedback:${id}`))
  const news = item || card

  // Antes que el SEO, que toma la dirección ya corregida.
  useEffect(() => {
    if (!item?.slug || slug === item.slug) return
    // Sin pasar por el router: un cambio de ruta reinicia la página y vuelve arriba en plena lectura.
    const { search, hash } = window.location
    window.history.replaceState(window.history.state, '', `${newsDetailPath(item)}${search}${hash}`)
  }, [item, slug])

  useScrollMemory(status === 'ready')
  useCountView(item?.id)
  useArticleSeo(item)

  useEffect(() => {
    if (!notice) return undefined
    const timer = window.setTimeout(() => setNotice(''), 2600)
    return () => window.clearTimeout(timer)
  }, [notice])

  const share = useCallback(
    async (channel) => {
      if (!news) return
      const url = `${window.location.origin}${newsDetailPath(news)}`
      const open = (href) => window.open(href, '_blank', 'noopener')
      try {
        if (channel === 'whatsapp') open(`https://wa.me/?text=${encodeURIComponent(`${news.title} ${url}`)}`)
        if (channel === 'facebook') {
          open(`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(url)}`)
        }
        if (channel === 'twitter') {
          open(`https://twitter.com/intent/tweet?text=${encodeURIComponent(news.title)}&url=${encodeURIComponent(url)}`)
        }
        if (channel === 'native') await navigator.share({ title: news.title, url })
        if (channel === 'copy_link') {
          await navigator.clipboard.writeText(url)
          setNotice('Enlace copiado')
        }
      } catch {
        if (channel === 'copy_link') setNotice('No se pudo copiar el enlace')
        return
      }
      recordNewsInteraction(news.id, { type: 'share', channel }).catch(() => {})
    },
    [news],
  )

  function vote(type) {
    if (feedback) return
    setFeedback(type)
    writeStorage('localStorage', `news-feedback:${id}`, type)
    recordNewsInteraction(id, { type })
      .then((res) => {
        if (res?.stats) setVotes(res.stats)
      })
      .catch(() => {})
  }

  if (status === 'missing') {
    return (
      <Notice title="No encontramos esa nota" text="Puede que se haya movido o que el enlace esté incompleto.">
        <Link to="/noticias" className="nt-btn nt-btn--ink">
          Ver todas las noticias
        </Link>
      </Notice>
    )
  }
  if (status === 'error') {
    return (
      <Notice title="No pudimos cargar la nota" text="Revisá tu conexión y volvé a intentar.">
        <button type="button" className="nt-btn nt-btn--ink" onClick={retry}>
          Reintentar
        </button>
      </Notice>
    )
  }
  if (!news) return <NewsDetailSkeleton />

  const stats = votes || item?.stats
  const gallery = item?.galleryItems || []
  const caption = [news.coverCaption, item?.coverCredit ? `Foto: ${item.coverCredit}` : ''].filter(Boolean).join(' · ')
  const topics = item
    ? [...(item.categorySlug ? [{ slug: item.categorySlug, name: item.category }] : []), ...item.tags]
    : []

  return (
    <div className="nt nt-note">
      <div className="nt-w">
        <ArticleHeader news={news} partial={!item} onShare={share} />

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

        <div className="nt-body">
          <div className="nt-rail" role="group" aria-label="Compartir">
            <small aria-hidden="true">Compartir</small>
            <ShareButtons onShare={share} channels={['whatsapp', 'facebook', 'twitter', 'copy_link']} />
          </div>

          <div className="nt-art">
            {item ? (
              <>
                <article data-reading-end>
                  <ArticleBody body={item.body} highlightText={item.highlightText}>
                    <Gallery items={gallery} onOpen={setPhoto} />
                  </ArticleBody>
                  <NewsDocumentViewer attachments={item.attachments} />
                </article>
                <div className="nt-end">
                  <div className="nt-end__row">
                    {topics.length ? (
                      <div>
                        <h2>Temas</h2>
                        <div className="nt-tags">
                          <NewsTags tags={topics} />
                        </div>
                      </div>
                    ) : null}
                    <div>
                      <h2>Compartir</h2>
                      <div className="nt-shr">
                        <ShareButtons onShare={share} channels={['whatsapp', 'facebook', 'copy_link']} />
                      </div>
                    </div>
                  </div>
                  <ArticleFeedback value={feedback} onChoose={vote} yes={stats?.usefulYes} no={stats?.usefulNo} />
                  <PrevNext previous={context?.previous} next={context?.next} />
                </div>
              </>
            ) : (
              <ArticleBodySkeleton />
            )}
          </div>

          <aside className="nt-side" aria-label="Más noticias">
            <MoreFromCategory category={news.category} items={context?.more} />
            <WhatsappCard url={context?.whatsappChannelUrl} />
          </aside>
        </div>

        <RelatedNews items={context?.related} />
      </div>

      {photo !== null && gallery[photo] ? (
        <Lightbox items={gallery} index={photo} onChange={setPhoto} onClose={() => setPhoto(null)} />
      ) : null}
      <div className={`nt-toast ${notice ? 'is-on' : ''}`} role="status">
        {notice}
      </div>
    </div>
  )
}
