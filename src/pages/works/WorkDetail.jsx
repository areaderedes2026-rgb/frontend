import { useEffect, useState } from 'react'
import L from 'leaflet'
import 'leaflet/dist/leaflet.css'
import { MapContainer, Marker, TileLayer } from 'react-leaflet'

function workPin(color) {
  return L.divIcon({
    className: '',
    html: `<div style="width:18px;height:18px;border-radius:999px;background:${color};border:2px solid #fff;box-shadow:0 4px 10px rgba(0,0,0,.25)"></div>`,
    iconSize: [18, 18],
    iconAnchor: [9, 9],
  })
}
import { Link, useParams } from 'react-router-dom'
import { StatusBadge } from '../../components/city/StatusBadge.jsx'
import { WorkTimeline } from '../../components/city/WorkTimeline.jsx'
import { WorkTypeIcon } from '../../components/city/WorkTypeIcon.jsx'
import { IconMapPin, IconShare } from '../../components/city/cityIcons.jsx'
import { Container } from '../../components/ui/Container.jsx'
import { workMetaDate, workStatusMeta, workTypeLabel } from '../../data/worksCatalog.js'
import { fetchWorkBySlug } from '../../services/worksService.js'
import { ROUTES } from '../../utils/constants.js'
import { getResponsiveMediaImage } from '../../utils/imageUrl.js'
import { ProgressBar } from '../../components/city/ProgressBar.jsx'
import { useNewsList } from '../../hooks/useNewsList.js'

export function WorkDetail() {
  const { slug } = useParams()
  const [work, setWork] = useState(null)
  const [error, setError] = useState('')
  const { items: news } = useNewsList()

  useEffect(() => {
    let cancelled = false
    fetchWorkBySlug(slug)
      .then((item) => {
        if (!cancelled) setWork(item)
      })
      .catch((e) => {
        if (!cancelled) setError(e.message || 'No se encontró la obra.')
      })
    return () => {
      cancelled = true
    }
  }, [slug])

  if (error) {
    return (
      <Container className="py-16">
        <p className="text-sm text-city-muted">{error}</p>
        <Link to={ROUTES.works} className="mt-4 inline-flex text-sm font-semibold text-city-blue">
          Volver a obras
        </Link>
      </Container>
    )
  }

  if (!work) {
    return (
      <Container className="py-16">
        <div className="city-media-skeleton h-[320px] rounded-[28px]" />
      </Container>
    )
  }

  const meta = workStatusMeta(work.status)
  const media = work.imageUrl
    ? getResponsiveMediaImage(work.imageUrl, {
        widths: [800, 1200, 1600],
        fallbackWidth: 1200,
        sizes: '100vw',
      })
    : null
  const related = news.filter((n) => (work.newsIds || []).map(String).includes(String(n.id)))
  const mapsUrl =
    work.lat != null && work.lng != null
      ? `https://www.google.com/maps/dir/?api=1&destination=${work.lat},${work.lng}`
      : null

  async function share() {
    const url = window.location.href
    if (navigator.share) {
      await navigator.share({ title: work.title, url }).catch(() => {})
      return
    }
    await navigator.clipboard.writeText(url)
  }

  return (
    <div className="bg-city-bg pb-16">
      <div className="relative h-[320px] min-[768px]:h-[420px] overflow-hidden">
        {media?.src ? (
          <img src={media.src} srcSet={media.srcSet} sizes={media.sizes} alt="" className="h-full w-full object-cover" />
        ) : (
          <div className={`flex h-full items-center justify-center bg-gradient-to-br ${meta.gradient} text-white`}>
            <WorkTypeIcon type={work.workType} className="h-20 w-20" />
          </div>
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent" />
        <Container className="absolute inset-x-0 bottom-6">
          <StatusBadge status={work.status} />
          <h1 className="mt-3 max-w-3xl font-display text-[32px] font-bold leading-tight text-white min-[768px]:text-[44px]">
            {work.title}
          </h1>
          {work.progress != null ? (
            <div className="mt-4 max-w-md">
              <div className="mb-1 flex justify-between text-sm text-white">
                <span>Avance</span>
                <span className="font-bold">{work.progress}%</span>
              </div>
              <ProgressBar value={work.progress} colorClass="bg-white" />
            </div>
          ) : null}
        </Container>
      </div>

      <Container className="mt-8 grid gap-8 min-[1200px]:grid-cols-[1.4fr_0.8fr]">
        <div>
          <p className="text-[16px] leading-relaxed text-city-ink">{work.description}</p>
          <dl className="mt-6 grid gap-3 text-sm min-[768px]:grid-cols-2">
            <div>
              <dt className="text-city-muted">Tipo</dt>
              <dd className="font-semibold">{workTypeLabel(work.workType)}</dd>
            </div>
            <div>
              <dt className="text-city-muted">Área</dt>
              <dd className="font-semibold">{work.areaName}</dd>
            </div>
            <div>
              <dt className="text-city-muted">Plazo</dt>
              <dd className="font-semibold">{workMetaDate(work) || 'A confirmar'}</dd>
            </div>
            {work.budget ? (
              <div>
                <dt className="text-city-muted">Presupuesto</dt>
                <dd className="font-semibold">{work.budget}</dd>
              </div>
            ) : null}
            {work.fundingSource ? (
              <div>
                <dt className="text-city-muted">Financiamiento</dt>
                <dd className="font-semibold">{work.fundingSource}</dd>
              </div>
            ) : null}
          </dl>

          <h2 className="mt-10 text-xl font-bold">Historial de avances</h2>
          <div className="mt-4">
            <WorkTimeline updates={work.updates} />
          </div>

          {work.galleryUrls?.length ? (
            <>
              <h2 className="mt-10 text-xl font-bold">Galería</h2>
              <div className="mt-4 grid grid-cols-2 gap-3 min-[768px]:grid-cols-3">
                {work.galleryUrls.map((url) => {
                  const img = getResponsiveMediaImage(url, { widths: [400, 800], fallbackWidth: 800, sizes: '33vw' })
                  return <img key={url} src={img.src} alt="" className="h-36 w-full rounded-2xl object-cover" loading="lazy" />
                })}
              </div>
            </>
          ) : null}

          {related.length ? (
            <>
              <h2 className="mt-10 text-xl font-bold">Noticias relacionadas</h2>
              <ul className="mt-4 space-y-2">
                {related.map((n) => (
                  <li key={n.id}>
                    <Link to={ROUTES.newsDetail(n.id)} className="font-semibold text-city-blue">
                      {n.title}
                    </Link>
                  </li>
                ))}
              </ul>
            </>
          ) : null}
        </div>

        <aside className="space-y-4">
          <button
            type="button"
            onClick={share}
            className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-full bg-city-ink text-sm font-semibold text-white"
          >
            <IconShare className="h-4 w-4" /> Compartir
          </button>
          {work.lat != null && work.lng != null ? (
            <div className="overflow-hidden rounded-[24px] bg-white shadow-city-card">
              <div className="h-56">
                <MapContainer center={[work.lat, work.lng]} zoom={15} className="h-full w-full" scrollWheelZoom={false}>
                  <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
                  <Marker position={[work.lat, work.lng]} icon={workPin(meta.pin)} />
                </MapContainer>
              </div>
              <div className="p-4">
                <p className="inline-flex items-center gap-1 text-sm text-city-muted">
                  <IconMapPin className="h-4 w-4" />
                  {work.locationLabel || 'Ubicación'}
                </p>
                {mapsUrl ? (
                  <a
                    href={mapsUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="mt-3 inline-flex h-11 w-full items-center justify-center rounded-full border border-city-border text-sm font-semibold"
                  >
                    Cómo llegar
                  </a>
                ) : null}
              </div>
            </div>
          ) : null}
        </aside>
      </Container>
    </div>
  )
}
