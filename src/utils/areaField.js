const GAP = 14
const TRIES = 60
const STEPS = 140

/** Azar repetible: la misma cantidad de áreas en el mismo espacio siempre queda igual. */
function randomFrom(seed) {
  let state = seed
  return () => {
    state = (state + 0x6d2b79f5) | 0
    let t = Math.imul(state ^ (state >>> 15), 1 | state)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

/** Cuánto hay que correr un círculo para que no pise la tarjeta del medio. */
function outOfCard(spot, r, card) {
  if (!card) return null
  const x = Math.max(card.left, Math.min(spot.x, card.left + card.width))
  const y = Math.max(card.top, Math.min(spot.y, card.top + card.height))
  const [dx, dy] = [spot.x - x, spot.y - y]
  const distance = Math.hypot(dx, dy)
  if (distance >= r) return null
  if (distance) return { x: (dx / distance) * (r - distance), y: (dy / distance) * (r - distance) }
  const toLeft = spot.x - card.left < card.width / 2
  return { x: toLeft ? card.left - r - spot.x : card.left + card.width + r - spot.x, y: 0 }
}

/**
 * Reparte `count` círculos sin orden aparente, sin tocarse, sin salirse y sin pisar la tarjeta.
 * Los primeros son más grandes. Devuelve centro y diámetro de cada uno.
 */
export function scatter({ width, height, count, card = null }) {
  if (!count || !width) return []
  const random = randomFrom(count * 977 + 11)
  const free = width * height - (card ? (card.width + GAP * 2) * (card.height + GAP * 2) : 0)
  const base = Math.max(44, Math.min(104, Math.sqrt(free / count) * 0.66))
  const spots = Array.from({ length: count }, (_, i) => ({
    size: Math.round(Math.max(44, base * (1.16 - 0.32 * (i / count) + (random() - 0.5) * 0.14))),
  }))

  const clamp = (spot) => {
    const r = spot.size / 2 + GAP / 2
    spot.x = Math.max(r, Math.min(width - r, spot.x))
    spot.y = Math.max(r, Math.min(height - r, spot.y))
  }

  spots.forEach((spot, i) => {
    let best = -Infinity
    for (let n = 0; n < TRIES; n += 1) {
      const candidate = { size: spot.size, x: random() * width, y: random() * height }
      clamp(candidate)
      if (outOfCard(candidate, spot.size / 2 + GAP, card)) continue
      const room = Math.min(width, ...spots.slice(0, i).map((other) => Math.hypot(other.x - candidate.x, other.y - candidate.y) - (other.size + spot.size) / 2))
      if (room > best) {
        best = room
        Object.assign(spot, { x: candidate.x, y: candidate.y })
      }
    }
    if (best === -Infinity) Object.assign(spot, { x: random() * width, y: random() * height })
  })

  for (let step = 0; step < STEPS; step += 1) {
    for (let i = 0; i < count; i += 1) {
      for (let j = i + 1; j < count; j += 1) {
        const [a, b] = [spots[i], spots[j]]
        const [dx, dy] = [b.x - a.x || 0.01, b.y - a.y || 0.01]
        const distance = Math.hypot(dx, dy)
        const push = ((a.size + b.size) / 2 + GAP - distance) / 2
        if (push <= 0) continue
        a.x -= (dx / distance) * push
        a.y -= (dy / distance) * push
        b.x += (dx / distance) * push
        b.y += (dy / distance) * push
      }
      const away = outOfCard(spots[i], spots[i].size / 2 + GAP, card)
      if (away) {
        spots[i].x += away.x
        spots[i].y += away.y
      }
      clamp(spots[i])
    }
  }
  return spots
}
