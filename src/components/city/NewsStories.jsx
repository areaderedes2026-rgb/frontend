import { useMemo, useState } from 'react'
import { getResponsiveMediaImage } from '../../utils/imageUrl.js'
import { StoryViewer } from './StoryViewer.jsx'

const STORAGE_KEY = 'trancas.news.stories.seen'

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

export function NewsStories({ groups = [] }) {
  const [seen, setSeen] = useState(readSeen)
  const [open, setOpen] = useState(null)

  const items = useMemo(
    () =>
      groups
        .map((g) => ({
          ...g,
          latest: g.items[0],
          unseen: g.items[0] && seen[g.name] !== g.items[0].id,
        }))
        .filter((g) => g.latest),
    [groups, seen],
  )

  function openGroup(group) {
    setOpen(group)
    const next = { ...seen, [group.name]: group.latest.id }
    setSeen(next)
    writeSeen(next)
  }

  return (
    <>
      <ul className="city-chip-scroll flex flex-nowrap gap-4 overflow-x-auto scroll-smooth snap-x snap-mandatory pb-1">
        {items.map((group) => {
          const media = group.latest.imageUrl
            ? getResponsiveMediaImage(group.latest.imageUrl, {
                widths: [86, 128, 172],
                fallbackWidth: 172,
                sizes: '86px',
                gravity: 'north',
              })
            : null
          return (
            <li key={group.name} className="snap-start">
              <button
                type="button"
                onClick={() => openGroup(group)}
                className="flex w-[76px] min-h-11 flex-col items-center gap-1.5 min-[768px]:w-[86px]"
              >
                <span
                  className={`flex h-[68px] w-[68px] items-center justify-center rounded-full p-[3px] min-[768px]:h-[86px] min-[768px]:w-[86px] ${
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
                <span className="line-clamp-1 w-full text-center text-[11.5px] font-semibold text-city-ink min-[768px]:text-[12.5px]">
                  {group.name}
                </span>
              </button>
            </li>
          )
        })}
      </ul>
      {open ? (
        <StoryViewer
          category={open.name}
          items={open.items.slice(0, 5)}
          onClose={() => setOpen(null)}
        />
      ) : null}
    </>
  )
}
