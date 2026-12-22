/**
 * Formato del cuerpo de las notas. Es texto plano con unas pocas marcas, así las notas viejas
 * (párrafos separados por una línea vacía) se ven bien sin convertirlas y no hay HTML que limpiar:
 *
 *   ## Subtítulo      > Destacado      - Lista      1. Lista numerada
 *   **negrita**       [texto](https://enlace)
 */
const BULLET = /^\s*[-•*]\s+/
const NUMBERED = /^\s*\d{1,2}[.)]\s+/
const INLINE =
  /\*\*(.+?)\*\*|\[([^\]\n]+)\]\(((?:https?:\/\/|mailto:|tel:|\/(?!\/))[^\s)]+)\)|(https?:\/\/[^\s<>]+)|([\w.+-]+@[\w-]+(?:\.[\w-]+)+)/g

function listBlock(lines, pattern, type) {
  return { type, items: lines.map((line) => line.replace(pattern, '').trim()) }
}

/** Separa en renglones de lista y texto común, para "Actividades:\n• Vóley\n• Atletismo". */
function splitLines(chunk) {
  const blocks = []
  let group = null
  for (const line of chunk.split('\n')) {
    if (!line.trim()) continue
    const type = BULLET.test(line) ? 'ul' : NUMBERED.test(line) ? 'ol' : 'p'
    if (group?.type === type) group.lines.push(line)
    else {
      group = { type, lines: [line] }
      blocks.push(group)
    }
  }
  return blocks.map(({ type, lines }) => {
    if (type === 'ul') return listBlock(lines, BULLET, 'ul')
    // Un único renglón "1. ..." es texto, no una lista.
    if (type === 'ol' && lines.length > 1) return listBlock(lines, NUMBERED, 'ol')
    return { type: 'p', text: lines.join('\n').trim() }
  })
}

export function parseArticle(body) {
  return String(body || '')
    .replace(/\r\n?/g, '\n')
    .split(/\n\s*\n/)
    .map((chunk) => chunk.trim())
    .filter(Boolean)
    .flatMap((chunk) => {
      if (/^##\s+/.test(chunk)) {
        const [first, ...rest] = chunk.split('\n')
        const heading = { type: 'h2', text: first.replace(/^##\s+/, '').trim() }
        return rest.length ? [heading, ...splitLines(rest.join('\n'))] : [heading]
      }
      if (/^>\s?/.test(chunk)) {
        const text = chunk
          .split('\n')
          .map((line) => line.replace(/^>\s?/, ''))
          .join('\n')
          .trim()
        return text ? [{ type: 'highlight', text }] : []
      }
      return splitLines(chunk)
    })
}

/** Trozos de una línea: texto, negrita o enlace. */
export function parseInline(text) {
  const parts = []
  let last = 0
  for (const match of String(text).matchAll(INLINE)) {
    let [raw] = match
    const [, bold, label, href, url, email] = match
    let part
    if (bold) part = { type: 'bold', text: bold }
    else if (label) part = { type: 'link', text: label, href }
    else if (email) part = { type: 'link', text: email, href: `mailto:${email}` }
    else {
      raw = url.replace(/[.,;:!?)\]»”"']+$/, '')
      part = { type: 'link', text: raw.replace(/^https?:\/\/(www\.)?/, ''), href: raw }
    }
    if (match.index > last) parts.push({ type: 'text', text: text.slice(last, match.index) })
    parts.push(part)
    last = match.index + raw.length
  }
  if (last < text.length) parts.push({ type: 'text', text: text.slice(last) })
  return parts
}
