import { Link } from 'react-router-dom'
import { workMetaDate, workStatusMeta } from '../../data/worksCatalog.js'
import { useCountUp } from '../../hooks/useCountUp.js'
import { ROUTES } from '../../utils/constants.js'
import { getResponsiveMediaImage } from '../../utils/imageUrl.js'
import { IconCalendar, IconMapPin } from './cityIcons.jsx'
import { ProgressBar } from './ProgressBar.jsx'
import { StatusBadge } from './StatusBadge.jsx'
import { WorkTypeIcon } from './WorkTypeIcon.jsx'

export function WorkCard({ work, className = '', preview = false }) {
  const meta = workStatusMeta(work.status)
  const hasProgress = work.progress != null && work.progress !== ''
  const { ref, value } = useCountUp(hasProgress ? Number(work.progress) : 0, { duration: 900 })
  const media = work.imageUrl
    ? getResponsiveMediaImage(work.imageUrl, {
        widths: [400, 640, 960],
        fallbackWidth: 640,
        sizes: '(min-width: 1200px) 33vw, (min-width: 768px) 50vw, 85vw',
      })
    : null
  const place = work.locationLabel || work.neighborhoods?.[0]?.name || work.neighborhoodIds?.[0] || ''
  const when = workMetaDate(work)
  const Comp = preview ? 'div' : Link
  const extra = preview ? {} : { to: ROUTES.workDetail(work.slug) }

  return (
    <Comp
      {...extra}
      className={`city-card-lift group flex h-full min-w-0 flex-col overflow-hidden rounded-[28px] bg-white shadow-city-card motion-safe:transition-transform motion-safe:duration-300 motion-safe:hover:-translate-y-1 ${className}`}
    >
      <div className="relative h-[200px] overflow-hidden">
        {media?.src ? (
          <img
            src={media.src}
            srcSet={media.srcSet}
            sizes={media.sizes}
            alt=""
            className="h-full w-full object-cover motion-safe:transition-transform motion-safe:duration-500 group-hover:scale-105"
            loading="lazy"
          />
        ) : (
          <div
            className={`flex h-full w-full items-center justify-center bg-gradient-to-br ${meta.gradient} text-white`}
          >
            <WorkTypeIcon type={work.workType} className="h-14 w-14" />
          </div>
        )}
        <div className="absolute left-3 top-3">
          <StatusBadge status={work.status} />
        </div>
      </div>
      <div className="flex flex-1 flex-col px-[22px] py-6 min-[768px]:px-6">
        <h3 className="line-clamp-2 text-[20px] font-semibold leading-snug tracking-[-0.02em] text-city-ink">
          {work.title}
        </h3>
        {hasProgress ? (
          <div ref={ref} className="mt-4">
            <div className="flex items-center justify-between text-sm">
              <span className="text-city-muted">Avance</span>
              <span className="font-bold text-city-ink">{value}%</span>
            </div>
            <ProgressBar
              value={work.progress}
              colorClass={meta.bar}
              className="mt-2"
              label={`Avance de ${work.title}`}
            />
          </div>
        ) : (
          <p className="mt-3 text-sm text-city-muted">Estado: {meta.label}</p>
        )}
        <div className="mt-auto flex flex-wrap items-center gap-x-3 gap-y-1 pt-4 text-[13px] text-city-muted">
          {place ? (
            <span className="inline-flex items-center gap-1">
              <IconMapPin className="h-3.5 w-3.5" />
              {place}
            </span>
          ) : null}
          {when ? (
            <span className="inline-flex items-center gap-1">
              <IconCalendar className="h-3.5 w-3.5" />
              {when}
            </span>
          ) : null}
        </div>
      </div>
    </Comp>
  )
}

export function WorkCardSkeleton() {
  return (
    <div className="overflow-hidden rounded-[28px] bg-white shadow-city-card">
      <div className="city-media-skeleton h-[200px]" />
      <div className="space-y-3 px-[22px] py-6">
        <div className="city-media-skeleton h-6 w-4/5 rounded-lg" />
        <div className="city-media-skeleton h-4 w-1/3 rounded-lg" />
        <div className="city-media-skeleton h-2 w-full rounded-full" />
        <div className="city-media-skeleton h-4 w-1/2 rounded-lg" />
      </div>
    </div>
  )
}
