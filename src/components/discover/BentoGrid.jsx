import { ImageTile } from './ImageTile.jsx'
import { IconTile } from './IconTile.jsx'

export function BentoGrid({ tiles = [], loading = false }) {
  const byId = Object.fromEntries(tiles.map((t) => [t.id, t]))
  const hero = byId.patrimonio || tiles[0]
  const wide = byId.paisajes || tiles[1]
  const gastro = byId.gastronomia || tiles[2]
  const stay = byId.hospedajes || tiles[3]

  if (loading) {
    return (
      <div className="grid gap-[18px] min-[768px]:grid-cols-2 min-[1200px]:grid-cols-[1.2fr_1fr_1fr] min-[1200px]:grid-rows-[300px_300px]">
        <div className="city-media-skeleton h-[380px] rounded-[24px] min-[768px]:col-span-2 min-[768px]:h-[320px] min-[1200px]:col-span-1 min-[1200px]:row-span-2 min-[1200px]:h-auto" />
        <div className="city-media-skeleton h-[300px] rounded-[24px] min-[768px]:col-span-2 min-[768px]:h-[320px] min-[1200px]:col-span-2 min-[1200px]:h-auto" />
        <div className="city-media-skeleton h-[180px] rounded-[22px]" />
        <div className="city-media-skeleton h-[180px] rounded-[22px]" />
      </div>
    )
  }

  return (
    <div className="grid gap-[18px] min-[768px]:grid-cols-2 min-[1200px]:grid-cols-[1.2fr_1fr_1fr] min-[1200px]:grid-rows-[300px_300px]">
      {hero ? (
        <ImageTile
          {...hero}
          size="hero"
          className="discover-unclip h-[380px] min-[768px]:col-span-2 min-[768px]:h-[320px] min-[1200px]:col-span-1 min-[1200px]:row-span-2 min-[1200px]:h-auto"
        />
      ) : null}
      {wide ? (
        <ImageTile
          {...wide}
          size="wide"
          className="discover-unclip h-[300px] min-[768px]:col-span-2 min-[768px]:h-[320px] min-[1200px]:col-span-2 min-[1200px]:h-auto"
        />
      ) : null}
      {gastro ? (
        <IconTile {...gastro} tone={gastro.iconTone || 'sun'} icon={gastro.icon || 'fork'} className="discover-unclip-card" />
      ) : null}
      {stay ? (
        <IconTile {...stay} tone={stay.iconTone || 'sky'} icon={stay.icon || 'bed'} className="discover-unclip-card" />
      ) : null}
    </div>
  )
}
