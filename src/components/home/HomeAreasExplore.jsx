import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { motion as Motion } from 'motion/react'
import { useAreas } from '../../hooks/useAreas.js'
import { getAreaHomeIcon } from '../../utils/areaHomeIcon.js'
import { ROUTES } from '../../utils/constants.js'

const SIZES = {
  sm: 'h-[4.35rem] w-[4.35rem] text-[1.35rem]',
  md: 'h-[5.4rem] w-[5.4rem] text-[1.55rem]',
  lg: 'h-[6.6rem] w-[6.6rem] text-[1.8rem]',
  xl: 'h-[8.1rem] w-[8.1rem] text-[2.1rem]',
}

const MOBILE_SIZES = {
  sm: 'h-[4.1rem] w-[4.1rem] text-[1.25rem]',
  md: 'h-[4.6rem] w-[4.6rem] text-[1.4rem]',
  lg: 'h-[5.35rem] w-[5.35rem] text-[1.55rem]',
  xl: 'h-[5.85rem] w-[5.85rem] text-[1.7rem]',
}

const SCATTER = [
  { t: 6, l: 36, s: 'xl', r: -7 },
  { t: 2, l: 8, s: 'md', r: 8 },
  { t: 0, l: 68, s: 'md', r: -5 },
  { t: 28, l: 58, s: 'lg', r: 6 },
  { t: 22, l: 18, s: 'sm', r: -11 },
  { t: 40, l: 2, s: 'md', r: 4 },
  { t: 16, l: 86, s: 'sm', r: 10 },
  { t: 48, l: 78, s: 'md', r: -8 },
  { t: 54, l: 32, s: 'sm', r: 7 },
  { t: 62, l: 10, s: 'lg', r: -3 },
  { t: 8, l: 50, s: 'sm', r: -12 },
  { t: 70, l: 54, s: 'md', r: 5 },
  { t: 38, l: 42, s: 'sm', r: 9 },
  { t: 74, l: 76, s: 'sm', r: -6 },
  { t: 44, l: 90, s: 'md', r: 3 },
  { t: 82, l: 24, s: 'md', r: 8 },
  { t: 58, l: 0, s: 'sm', r: -8 },
  { t: 86, l: 62, s: 'lg', r: -4 },
  { t: 32, l: 74, s: 'sm', r: 11 },
  { t: 78, l: 4, s: 'sm', r: 6 },
  { t: 24, l: 4, s: 'sm', r: -9 },
]

function featuredSize(area, index) {
  const hay = `${area.slug} ${area.title}`.toLowerCase()
  if (/deporte/.test(hay)) return 'xl'
  if (/obra/.test(hay)) return 'lg'
  if (/ambiente/.test(hay) && index < 8) return 'lg'
  return null
}

function AreaTile({
  area,
  size,
  rotate = 0,
  dimmed = false,
  showName,
  onEnter,
  onLeave,
  delay = 0,
  floatMs = 5200,
}) {
  const Icon = getAreaHomeIcon(area)
  const box = showName === 'always' ? MOBILE_SIZES[size] || MOBILE_SIZES.md : SIZES[size] || SIZES.md

  return (
    <Motion.div
      initial={{ opacity: 0, y: 18, scale: 0.92 }}
      whileInView={{ opacity: 1, y: 0, scale: 1 }}
      viewport={{ once: true, amount: 0.2 }}
      transition={{ delay, duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
      className={`transition-opacity duration-300 ${dimmed ? 'opacity-35' : 'opacity-100'}`}
    >
      <div
        className="motion-safe:animate-area-float"
        style={{
          animationDuration: `${floatMs}ms`,
          animationDelay: `${delay * 400}ms`,
        }}
      >
        <Link
          to={ROUTES.area(area.slug)}
          onMouseEnter={onEnter}
          onMouseLeave={onLeave}
          onFocus={onEnter}
          onBlur={onLeave}
          style={{ transform: `rotate(${rotate}deg)` }}
          className="group relative flex flex-col items-center text-center outline-none"
        >
          <span
            className={`grid ${box} place-items-center rounded-[1.35rem] border border-sky-100 bg-white text-[#123056] shadow-[0_12px_34px_-18px_rgba(15,39,84,0.35)] transition duration-300 group-hover:-translate-y-1.5 group-hover:scale-110 group-hover:border-[#123056] group-hover:bg-[#123056] group-hover:text-white group-hover:shadow-[0_22px_40px_-16px_rgba(15,39,84,0.45)] group-focus-visible:-translate-y-1.5 group-focus-visible:scale-110 group-focus-visible:border-[#123056] group-focus-visible:bg-[#123056] group-focus-visible:text-white group-focus-visible:outline-2 group-focus-visible:outline-offset-4 group-focus-visible:outline-sky-400`}
          >
            <Icon aria-hidden className="h-[1em] w-[1em] stroke-[1.7]" />
          </span>
          <span
            className={
              showName === 'always'
                ? 'mt-2 max-w-[6.8rem] text-[11px] font-semibold leading-tight text-[#123056]'
                : 'pointer-events-none absolute top-[calc(100%+0.45rem)] left-1/2 z-10 w-36 -translate-x-1/2 text-[12px] font-semibold leading-tight text-[#123056] opacity-0 transition duration-300 group-hover:opacity-100 group-focus-visible:opacity-100'
            }
          >
            {area.title}
          </span>
        </Link>
      </div>
    </Motion.div>
  )
}

export function HomeAreasExplore() {
  const { areas, loading } = useAreas()
  const [active, setActive] = useState(null)

  const items = useMemo(
    () =>
      (Array.isArray(areas) ? areas : []).map((area, index) => {
        const layout = SCATTER[index % SCATTER.length]
        return {
          area,
          ...layout,
          s: featuredSize(area, index) || layout.s,
        }
      }),
    [areas],
  )

  if (!loading && items.length === 0) return null

  return (
    <div className="relative">
      <div
        className="pointer-events-none absolute -right-10 top-8 h-64 w-64 rounded-full bg-sky-100/70 blur-3xl"
        aria-hidden
      />
      <div
        className="pointer-events-none absolute right-[18%] top-[42%] h-40 w-40 rounded-full bg-sky-50 blur-2xl"
        aria-hidden
      />

      <div className="relative grid items-center gap-10 lg:grid-cols-[minmax(16rem,24rem)_minmax(0,1fr)] lg:gap-8 xl:grid-cols-[minmax(18rem,26rem)_minmax(0,1fr)]">
        <div className="relative z-10 max-w-xl">
          <p className="inline-flex rounded-full border border-sky-100 bg-sky-50 px-3 py-1 text-[11px] font-bold uppercase tracking-[0.16em] text-sky-800">
            Áreas municipales
          </p>
          <h2 className="mt-4 font-serif text-3xl font-bold tracking-tight text-[#171b22] text-balance sm:text-4xl lg:text-[2.65rem] lg:leading-[1.12]">
            Explorá las áreas municipales
          </h2>
          <span className="mt-4 block h-0.5 w-12 rounded-full bg-sky-600" aria-hidden />
          <p className="mt-4 max-w-md text-sm leading-relaxed text-[#4b505a] sm:text-base">
            Conocé las dependencias, sus funciones y la información principal de cada área.
          </p>
          <Link
            to={ROUTES.areas}
            className="mt-7 inline-flex min-h-11 items-center gap-2 rounded-full bg-[#123056] px-5 text-sm font-semibold text-white shadow-sm transition hover:bg-[#0d2344] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-500"
          >
            Ver todas las áreas
            <span aria-hidden>→</span>
          </Link>
        </div>

        <div className="relative">
          {loading ? (
            <div className="flex min-h-64 flex-wrap justify-center gap-4 py-8 lg:min-h-[34rem]">
              {Array.from({ length: 8 }).map((_, i) => (
                <div
                  key={i}
                  className="h-20 w-20 animate-pulse rounded-[1.35rem] bg-sky-50"
                />
              ))}
            </div>
          ) : (
            <>
              <div className="flex flex-wrap justify-center gap-x-4 gap-y-6 px-1 py-2 lg:hidden">
                {items.map((item, i) => (
                  <div key={item.area.slug} className="w-[5.6rem]">
                    <AreaTile
                      area={item.area}
                      size={item.s === 'xl' ? 'lg' : item.s}
                      rotate={item.r * 0.45}
                      showName="always"
                      delay={Math.min(i * 0.035, 0.45)}
                      floatMs={4800 + (i % 5) * 500}
                    />
                  </div>
                ))}
              </div>

              <div
                className="relative hidden min-h-[34rem] w-full overflow-visible pr-20 lg:block xl:min-h-[38rem]"
                onMouseLeave={() => setActive(null)}
              >
                {items.map((item, i) => (
                  <div
                    key={item.area.slug}
                    className="absolute z-10"
                    style={{
                      top: `${item.t}%`,
                      left: `${item.l}%`,
                      zIndex: active === item.area.slug ? 30 : 10,
                    }}
                  >
                    <AreaTile
                      area={item.area}
                      size={item.s}
                      rotate={item.r}
                      dimmed={Boolean(active) && active !== item.area.slug}
                      showName="hover"
                      onEnter={() => setActive(item.area.slug)}
                      onLeave={() => setActive((prev) => (prev === item.area.slug ? null : prev))}
                      delay={Math.min(i * 0.04, 0.55)}
                      floatMs={5000 + (i % 6) * 450}
                    />
                  </div>
                ))}
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  )
}
