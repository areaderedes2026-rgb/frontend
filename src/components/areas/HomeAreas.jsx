import { useEffect, useMemo, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { AnimatePresence, motion as Motion, useReducedMotion } from 'motion/react'
import { areaIcon, toneOf } from '../../data/areaCatalog.js'
import { useAreas } from '../../hooks/useAreas.js'
import { scatter } from '../../utils/areaField.js'
import { ROUTES } from '../../utils/constants.js'
import { getResponsiveMediaImage } from '../../utils/imageUrl.js'
import { SectionHeader } from '../city/SectionHeader.jsx'
import { NewsIcon } from '../news/NewsIcon.jsx'
import { Container } from '../ui/Container.jsx'
import { AreaIcon } from './AreaIcon.jsx'
import '../news/noticias.css'
import './areas.css'

const REACH = 190
const PICK = 34
const DWELL_MS = 70
const TOUR_MS = 3400
const REST_MS = 5000
const EASE = [0.22, 1, 0.36, 1]
const EXPECTED = 21

const coverOf = (area) => getResponsiveMediaImage(area.coverImage, { widths: [480, 800], fallbackWidth: 480, sizes: '(min-width: 1024px) 400px, 92vw' })

/** Mide el espacio y reparte los íconos: alrededor de la tarjeta o, si no hay lugar, debajo. */
function useField(count) {
  const field = useRef(null)
  const card = useRef(null)
  const [box, setBox] = useState(null)

  useEffect(() => {
    const measure = () => {
      if (!field.current || !card.current) return
      const { offsetWidth: width, offsetHeight: height } = field.current
      const around = getComputedStyle(field.current).position === 'absolute'
      const { offsetLeft: left, offsetTop: top, offsetWidth, offsetHeight } = card.current
      const next = { width, height, card: around ? { left, top, width: offsetWidth, height: offsetHeight } : null }
      setBox((prev) => (JSON.stringify(prev) === JSON.stringify(next) ? prev : next))
    }
    const observer = new ResizeObserver(measure)
    observer.observe(field.current)
    observer.observe(card.current)
    return () => observer.disconnect()
  }, [])

  const spots = useMemo(() => (box ? scatter({ ...box, count }) : []), [box, count])
  return { field, card, spots, around: Boolean(box?.card) }
}

/** Los íconos se acercan, se corren y toman color según dónde está el cursor. */
function useMagnet(list, spots, enabled) {
  const frame = useRef(0)
  const pointer = useRef(null)
  const values = useRef([])

  useEffect(() => () => cancelAnimationFrame(frame.current), [])

  function tick() {
    let moving = false
    const at = pointer.current
    spots.forEach((spot, i) => {
      const node = list.current?.children[i]
      if (!node) return
      const now = values.current[i] || { near: 0, x: 0, y: 0 }
      let goal = { near: 0, x: 0, y: 0 }
      if (at) {
        const [dx, dy] = [spot.x - at.x, spot.y - at.y]
        const near = Math.max(0, 1 - Math.hypot(dx, dy) / REACH)
        goal = { near, x: dx * near * 0.22, y: dy * near * 0.22 }
      }
      const next = Object.fromEntries(Object.keys(goal).map((key) => [key, now[key] + (goal[key] - now[key]) * 0.16]))
      if (Math.abs(goal.near - next.near) > 0.004 || Math.hypot(goal.x - next.x, goal.y - next.y) > 0.1) moving = true
      values.current[i] = next
      node.style.setProperty('--near', next.near.toFixed(3))
      node.style.setProperty('--dx', `${next.x.toFixed(1)}px`)
      node.style.setProperty('--dy', `${next.y.toFixed(1)}px`)
    })
    frame.current = moving ? requestAnimationFrame(tick) : 0
  }

  return (next) => {
    pointer.current = next
    if (enabled && !frame.current) frame.current = requestAnimationFrame(tick)
  }
}

function AreasField({ areas, loading }) {
  const still = useReducedMotion()
  const count = loading ? EXPECTED : areas.length
  const { field, card, spots, around } = useField(count)
  const stage = useRef(null)
  const list = useRef(null)
  // Al tocar, el foco llega antes que el clic: se anota si ya se estaba mostrando.
  const firstTouch = useRef(false)
  const wait = useRef({ dwell: 0, over: null, restUntil: 0 })
  const [active, setActive] = useState(0)
  const [seen, setSeen] = useState(false)
  const [visible, setVisible] = useState(false)
  const pull = useMagnet(list, spots, !still)
  const area = areas[active] || areas[0]

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        setVisible(entry.isIntersecting)
        if (entry.intersectionRatio > 0.12) setSeen(true)
      },
      { threshold: [0, 0.13] },
    )
    observer.observe(stage.current)
    const timers = wait.current
    return () => {
      observer.disconnect()
      window.clearTimeout(timers.dwell)
    }
  }, [])

  // Sin nadie explorando, las áreas se van presentando solas.
  useEffect(() => {
    if (!visible || still || areas.length < 2) return undefined
    const timer = window.setInterval(() => {
      if (document.hidden || Date.now() < wait.current.restUntil) return
      setActive((prev) => nextOf(prev, areas.length))
    }, TOUR_MS)
    return () => window.clearInterval(timer)
  }, [visible, still, areas.length])

  // Con mouse se puede ir a cualquiera: se bajan todas las portadas. En el celular, solo la que sigue.
  useEffect(() => {
    if (!visible || !areas.length) return
    const next = around ? areas : [areas[nextOf(active, areas.length)]]
    for (const { src, srcSet, sizes } of next.map(coverOf)) {
      if (src) Object.assign(new Image(), { sizes, srcset: srcSet, src })
    }
  }, [visible, around, areas, active])

  const rest = (ms) => {
    wait.current.restUntil = Date.now() + ms
  }

  function choose(i) {
    if (wait.current.over === i) return
    wait.current.over = i
    window.clearTimeout(wait.current.dwell)
    // Cruzar rápido hacia la tarjeta no cambia lo que se está mirando.
    if (i !== null) wait.current.dwell = window.setTimeout(() => setActive(i), DWELL_MS)
  }

  function onMove(event) {
    if (event.pointerType === 'touch') return
    rest(REST_MS)
    const box = field.current.getBoundingClientRect()
    const at = { x: event.clientX - box.left, y: event.clientY - box.top }
    pull(at)
    if (card.current.contains(event.target)) {
      choose(null)
      return
    }
    let best = null
    let room = PICK
    spots.forEach((spot, i) => {
      const distance = Math.hypot(spot.x - at.x, spot.y - at.y) - spot.size / 2
      if (distance < room) {
        room = distance
        best = i
      }
    })
    choose(best)
  }

  function onLeave() {
    pull(null)
    choose(null)
  }

  const image = area ? coverOf(area) : null

  return (
    <div ref={stage} className="ar-stage" data-seen={seen || undefined} data-play={visible || undefined} onPointerMove={onMove} onPointerLeave={onLeave}>
      <div ref={card} className="ar-now" data-tone={area ? toneOf(areaIcon(area)) : undefined}>
        {area ? (
          <Link to={ROUTES.area(area.slug)} className="ar-now__link" tabIndex={-1} aria-hidden="true">
            <div className="ar-now__im">
              <AnimatePresence initial={false}>
                <Motion.img
                  key={area.slug}
                  src={image.src}
                  srcSet={image.srcSet || undefined}
                  sizes={image.sizes}
                  alt=""
                  loading="lazy"
                  initial={{ opacity: 0, scale: still ? 1 : 1.07 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: still ? 0 : 0.55, ease: EASE }}
                />
              </AnimatePresence>
            </div>
            <div className="ar-now__b">
              <AnimatePresence initial={false} mode="popLayout">
                <Motion.div
                  key={area.slug}
                  initial={{ opacity: 0, y: still ? 0 : 14 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: still ? 0 : -10 }}
                  transition={{ duration: still ? 0 : 0.34, ease: EASE }}
                >
                  <span className="ar-tile ar-now__ico" data-tone={toneOf(areaIcon(area))}>
                    <AreaIcon name={areaIcon(area)} size={28} />
                  </span>
                  <h3>{area.title}</h3>
                  <p>{area.description}</p>
                </Motion.div>
              </AnimatePresence>
              <span className="ar-now__go">
                Conocer el área <NewsIcon name="arrow" size={18} />
              </span>
            </div>
          </Link>
        ) : (
          <div className="ar-now__link nt-sk" />
        )}
      </div>

      <div ref={field} className="ar-field">
        <ul ref={list} aria-label="Áreas municipales">
          {spots.map((spot, i) => {
            const item = areas[i]
            const icon = item ? areaIcon(item) : ''
            return (
              <li
                key={item?.slug || i}
                className="ar-spot"
                style={{
                  left: spot.x - spot.size / 2,
                  top: spot.y - spot.size / 2,
                  width: spot.size,
                  height: spot.size,
                  '--i': i,
                  '--fromx': `${around ? (field.current.offsetWidth / 2 - spot.x) * 0.7 : 0}px`,
                  '--fromy': `${around ? (field.current.offsetHeight / 2 - spot.y) * 0.7 : 40}px`,
                }}
              >
                {item ? (
                  <Link
                    to={ROUTES.area(item.slug)}
                    className="ar-bub"
                    data-tone={toneOf(icon)}
                    data-on={i === active || undefined}
                    onPointerDown={(event) => {
                      firstTouch.current = event.pointerType === 'touch' && i !== active
                    }}
                    onFocus={() => {
                      rest(REST_MS * 4)
                      setActive(i)
                    }}
                    onClick={(event) => {
                      // Con el dedo, el primer toque la muestra y el segundo entra.
                      if (!firstTouch.current) return
                      firstTouch.current = false
                      event.preventDefault()
                      rest(REST_MS * 4)
                      setActive(i)
                    }}
                  >
                    <span className="ar-bub__in">
                      <AreaIcon name={icon} size={Math.round(spot.size * 0.42)} />
                    </span>
                    <span className="sr-only">{item.title}</span>
                  </Link>
                ) : (
                  <span className="ar-bub nt-sk" />
                )}
              </li>
            )
          })}
        </ul>
      </div>
    </div>
  )
}

/** Salta por la lista en vez de seguirla: el recorrido pasa por íconos alejados entre sí. */
function nextOf(prev, total) {
  let step = 8 % total || 1
  while (gcd(step, total) !== 1) step += 1
  return (prev + step) % total
}

const gcd = (a, b) => (b ? gcd(b, a % b) : a)

export function HomeAreas() {
  const { areas, loading, failed, retry } = useAreas()
  if (!loading && !failed && !areas.length) return null

  return (
    <section id="areas" className="city-section" aria-labelledby="titulo-areas-inicio">
      <Container>
        <SectionHeader
          titleId="titulo-areas-inicio"
          title="Áreas"
          highlight="municipales."
          showActionOnMobile={false}
          action={
            <Link to={ROUTES.areas} className="inline-flex h-11 min-h-11 items-center rounded-full bg-city-ink px-5 text-sm font-semibold text-white">
              Todas las áreas
            </Link>
          }
        />
        <div className="nt nt-home">
          {failed ? (
            <div className="nt-home__msg" role="alert">
              <div>
                <h3>No pudimos cargar las áreas</h3>
                <p>Revisá tu conexión y volvé a intentar.</p>
              </div>
              <button type="button" className="nt-btn nt-btn--ink" onClick={retry}>
                Reintentar
              </button>
            </div>
          ) : (
            <AreasField areas={areas} loading={loading} />
          )}
          <Link to={ROUTES.areas} className="nt-btn nt-btn--ink ar-home__all">
            Todas las áreas
          </Link>
        </div>
      </Container>
    </section>
  )
}
