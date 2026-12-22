import { lazy, Suspense, useMemo, useState } from 'react'
import { getResponsiveMediaImage } from '../../utils/imageUrl.js'

const StoryViewer = lazy(() =>
  import('./StoryViewer.jsx').then((m) => ({ default: m.StoryViewer })),
)

const STORAGE_KEY = 'trancas.news.stories.seen.v2'

function readSeen() {
  try {
    return JSON.parse(window.localStorage.getItem(STORAGE_KEY) || '{}') || {}
  } catch {
    return {}
  }
}

function writeSeen(map) {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(map))
  } catch {
    /* ignore */
  }
}

function groupKey(group) {
  return String(group.id || group.name)
}

function latestId(group) {
  return String(group.latest?.id || group.items?.[0]?.id || '')
}

export function NewsStories({ groups = [], className = '' }) {
  const [seen, setSeen] = useState(readSeen)
  const [open, setOpen] = useState(null)

  const items = useMemo(
    () =>
      groups
        .map((g) => {
          const latest = g.latest || g.items?.[0]
          const key = `${groupKey(g)}:${latestId({ ...g, latest })}`
          return {
            ...g,
            name: g.title || g.name,
            latest,
            unseen: latest && seen[groupKey(g)] !== String(latest.id),
            seenKey: key,
          }
        })
        .filter((g) => g.latest)
        .slice(0, 8),
    [groups, seen],
  )

  function openGroup(group) {
    setOpen(group)
    const next = { ...seen, [groupKey(group)]: String(group.latest.id) }
    setSeen(next)
    writeSeen(next)
  }

  return (
    <>
      <ul className={`city-chip-scroll flex flex-nowrap gap-4 overflow-x-auto scroll-smooth snap-x snap-mandatory pb-1 ${className}`}>
        {items.map((group) => {
          const cover = group.coverUrl || group.coverImageUrl || group.latest.imageUrl
          const media = cover
            ? getResponsiveMediaImage(cover, {
                widths: [86, 128, 172],
                fallbackWidth: 172,
                sizes: '86px',
                gravity: 'north',
              })
            : null
          return (
            <li key={groupKey(group)} className="snap-start">
              <button
                type="button"
                onClick={() => openGroup(group)}
                className="flex w-[76px] min-h-11 flex-col items-center gap-1.5 min-[768px]:w-[86px]"
              >
                <span
                  className={`story-ring flex h-[68px] w-[68px] items-center justify-center rounded-full p-[3px] min-[768px]:h-[86px] min-[768px]:w-[86px] ${
                    group.unseen ? 'news-story-ring' : 'bg-[#E3E5DD]'
                  }`}
                >
                  <span className="flex h-full w-full overflow-hidden rounded-full bg-white p-[2px]">
                    {media?.src ? (
                      <img
                        src={media.src}
                        alt=""
                        width={86}
                        height={86}
                        loading="lazy"
                        className="h-full w-full rounded-full object-cover object-top"
                      />
                    ) : (
                      <span className="h-full w-full rounded-full bg-[#EEF0EA]" />
                    )}
                  </span>
                </span>
                <span className="w-full truncate text-center text-[11.5px] font-semibold text-city-ink min-[768px]:text-[12.5px]">
                  {group.name}
                </span>
              </button>
            </li>
          )
        })}
      </ul>
      {open ? (
        <Suspense fallback={null}>
          <StoryViewer
            category={open.name}
            items={(open.items || []).slice(0, 5)}
            onClose={() => setOpen(null)}
          />
        </Suspense>
      ) : null}
    </>
  )
}
