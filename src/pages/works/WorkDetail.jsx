import { lazy, Suspense, useCallback, useEffect, useMemo, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { Gallery } from '../../components/news/Gallery.jsx'
import { Lightbox } from '../../components/news/Lightbox.jsx'
import { NewsCard } from '../../components/news/NewsCard.jsx'
import { NewsIcon } from '../../components/news/NewsIcon.jsx'
import { ShareButtons } from '../../components/news/ShareButtons.jsx'
import { WorkAdvance } from '../../components/works/WorkAdvance.jsx'
import { WorksGrid } from '../../components/works/WorkCard.jsx'
import { WorkMedia } from '../../components/works/WorkMedia.jsx'
import { WorkStatus } from '../../components/works/WorkStatus.jsx'
import { WorkUpdates } from '../../components/works/WorkUpdates.jsx'
import { isWorkOnMap, workDay, workProgress, workStatusMeta, workTypeLabel } from '../../data/worksCatalog.js'
import { useNewsList } from '../../hooks/useNewsList.js'
import { usePageSeo } from '../../hooks/usePageSeo.js'
import { useScrollMemory } from '../../hooks/useScrollMemory.js'
import { useWork, useWorkHoods, useWorks } from '../../hooks/useWorks.js'
import { ROUTES } from '../../utils/constants.js'
import { dayKeyAr } from '../../utils/eventTime.js'
import { resolveMediaUrl, withCloudinaryTransform } from '../../utils/imageUrl.js'
import { shareLink } from '../../utils/shareLink.js'
import '../../components/news/noticias.css'
import '../../components/works/obras.css'

const MiniMap = lazy(() => import('../../components/map/MiniMap.jsx').then((m) => ({ default: m.MiniMap })))
const CHANNELS = ['whatsapp', 'facebook', 'copy_link', 'native']
const MAX_OTHERS = 3

export function WorkDetail() {
  const { slug } = useParams()
  return <WorkView key={slug} slug={slug} />
}

function WorkSkeleton() {
  return (
    <div className="nt" aria-busy="true" aria-label="Cargando la obra">
      <div className="nt-w ob-page">
        <div className="nt-ah">
          <span className="nt-sk nt-sk--line" style={{ width: 120 }} />
          <span className="nt-sk nt-sk--h1" />
        </div>
        <div className="ob-detail">
          <div className="ob-cover nt-sk" />
          <div className="ob-side">
            <div className="nt-c nt-sk" style={{ height: 380 }} />
          </div>
        </div>
      </div>
    </div>
  )
}

function WorkView({ slug }) {
  const { work, status, retry } = useWork(slug)
  if (work) return <WorkArticle work={work} />
  if (status === 'loading') return <WorkSkeleton />
  const missing = status === 'missing'
  return (
    <div className="nt">
      <div className="nt-w ob-page">
        <div className="nt-c nt-empty nt-empty--page" role="alert">
          <h1>{missing ? 'Esa obra ya no está publicada' : 'No pudimos cargar la obra'}</h1>
          <p>{missing ? 'Puede que se haya dado de baja o que el enlace esté incompleto.' : 'Revisá tu conexión y volvé a intentar.'}</p>
          {missing ? (
            <Link to={ROUTES.works} className="nt-btn nt-btn--ink">
              Ver todas las obras
            </Link>
          ) : (
            <button type="button" className="nt-btn nt-btn--ink" onClick={retry}>
              Reintentar
            </button>
          )}
        </div>
      </div>
    </div>
  )
}

/** Solo los datos que están cargados. */
function factsOf(work, hoods) {
  const today = dayKeyAr()
  const endLabel = work.status === 'finalizada' ? 'Terminó' : work.status === 'por_inaugurar' ? 'Inauguración prevista' : 'Final previsto'
  return [
    ['Lugar', work.locationLabel],
    [hoods.length === 1 ? 'Barrio' : 'Barrios', hoods.filter((name) => name !== work.locationLabel).join(', ')],
    [work.startDate > today ? 'Empieza' : 'Empezó', workDay(work.startDate)],
    [endLabel, workDay(work.endDate)],
    ['A cargo de', work.areaName],
    ['Presupuesto', work.budget],
    ['Financiamiento', work.fundingSource],
  ].filter(([, value]) => value)
}

function RelatedNews({ ids }) {
  const { items } = useNewsList()
  const related = ids.map((id) => items.find((item) => String(item.id) === String(id))).filter(Boolean)
  if (!related.length) return null
  return (
    <section aria-labelledby="ob-noticias">
      <h2 id="ob-noticias">Noticias de esta obra</h2>
      <div className="ob-news">
        {related.map((item) => (
          <NewsCard key={item.id} news={item} />
        ))}
      </div>
    </section>
  )
}

function WorkArticle({ work }) {
  const { works } = useWorks()
  const hoods = useWorkHoods()(work)
  const [zoom, setZoom] = useState(null)
  const [notice, setNotice] = useState('')
  const closeZoom = useCallback(() => setZoom(null), [setZoom])
  const url = `${window.location.origin}${ROUTES.workDetail(work.slug)}`
  const cover = work.imageUrl ? resolveMediaUrl(work.imageUrl) : ''
  const gallery = (work.galleryUrls || []).map((photo) => ({ url: photo, caption: '' }))
  const others = works.filter((item) => item.id !== work.id).slice(0, MAX_OTHERS)
  const facts = factsOf(work, hoods)
  const percent = workProgress(work) !== null && work.status !== 'finalizada'
  const directions = isWorkOnMap(work) ? `https://www.google.com/maps/dir/?api=1&destination=${work.lat},${work.lng}` : ''

  const seo = useMemo(
    () => ({
      title: `${work.title} | Municipalidad de Trancas`,
      description: [workStatusMeta(work.status).label, work.locationLabel, work.description].filter(Boolean).join(' · ').replace(/\s+/g, ' ').slice(0, 200),
      image: cover ? withCloudinaryTransform(cover, 'f_jpg,q_auto,c_fill,w_1200,h_630') : undefined,
    }),
    [work, cover],
  )
  usePageSeo(seo)
  useScrollMemory(true)

  useEffect(() => {
    if (!notice) return undefined
    const timer = window.setTimeout(() => setNotice(''), 2200)
    return () => window.clearTimeout(timer)
  }, [notice])

  async function share(channel) {
    const done = await shareLink(channel, { title: work.title, url })
    if (channel === 'copy_link') setNotice(done ? 'Enlace copiado' : 'No se pudo copiar el enlace')
  }

  return (
    <div className="nt">
      <article className="nt-w ob-page">
        <header className="nt-ah">
          <nav aria-label="Migas de pan" className="nt-crumb">
            <Link to="/">Inicio</Link>
            <span aria-hidden="true">/</span>
            <Link to={ROUTES.works}>Obras</Link>
          </nav>
          <div className="nt-tags">
            <WorkStatus status={work.status} />
            <span className="nt-lbl nt-lbl--inst">{workTypeLabel(work.workType)}</span>
          </div>
          <h1>{work.title}</h1>
        </header>

        <div className="ob-detail">
          {cover ? (
            <button type="button" className="ob-cover" aria-label="Ampliar la foto" onClick={() => setZoom({ items: [{ url: work.imageUrl, caption: '' }], index: 0 })}>
              <WorkMedia work={work} sizes="(min-width: 1100px) 880px, 100vw" loading="eager" />
              <span className="ob-cover__zoom" aria-hidden="true">
                <NewsIcon name="zoomIn" size={20} />
              </span>
            </button>
          ) : (
            <div className="ob-cover ob-cover--plain">
              <WorkMedia work={work} />
            </div>
          )}

          <aside className="ob-side" aria-label="Datos de la obra">
            <section className="nt-c ob-info">
              {percent || facts.length ? <h2>Datos de la obra</h2> : null}
              <WorkAdvance work={work} />
              {facts.length ? (
                <dl className="ob-facts">
                  {facts.map(([label, value]) => (
                    <div key={label}>
                      <dt>{label}</dt>
                      <dd>{value}</dd>
                    </div>
                  ))}
                </dl>
              ) : null}
              <div className="ob-share">
                <p>Compartir</p>
                <div className="nt-shr">
                  <ShareButtons onShare={share} channels={CHANNELS} />
                </div>
              </div>
            </section>
            {directions ? (
              <section className="nt-c ob-where" aria-label="Dónde queda">
                <Suspense fallback={<div className="nt-sk h-56 w-full" />}>
                  <MiniMap lat={work.lat} lng={work.lng} color={workStatusMeta(work.status).pin} icon="cone" />
                </Suspense>
                <a className="nt-btn ob-btn--line" href={directions} target="_blank" rel="noreferrer">
                  <NewsIcon name="pin" size={18} /> Cómo llegar
                </a>
              </section>
            ) : null}
          </aside>

          <div className="ob-body">
            {work.description ? (
              <section aria-labelledby="ob-sobre">
                <h2 id="ob-sobre">Sobre la obra</h2>
                <p className="ob-text">{work.description}</p>
              </section>
            ) : null}
            {work.updates?.length ? <WorkUpdates updates={work.updates} onOpen={(items, index) => setZoom({ items, index })} /> : null}
            <Gallery items={gallery} onOpen={(index) => setZoom({ items: gallery, index })} />
            {work.newsIds?.length ? <RelatedNews ids={work.newsIds} /> : null}
          </div>
        </div>

        {others.length ? (
          <section className="ob-others" aria-labelledby="ob-otras">
            <div className="nt-sec">
              <h2 id="ob-otras">Otras obras</h2>
            </div>
            <WorksGrid works={others} />
          </section>
        ) : null}
        <Link to={ROUTES.works} className="nt-btn ob-btn--line ob-back">
          Ver todas las obras
        </Link>
      </article>

      {zoom ? (
        <Lightbox items={zoom.items} index={zoom.index} onChange={(index) => setZoom((prev) => ({ ...prev, index }))} onClose={closeZoom} />
      ) : null}
      <p role="status" className={`nt-toast ${notice ? 'is-on' : ''}`}>
        {notice}
      </p>
    </div>
  )
}
