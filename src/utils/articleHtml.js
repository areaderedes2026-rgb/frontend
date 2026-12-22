import { parseArticle, parseInline } from './articleBlocks.js'

/*
 * Ida y vuelta entre el texto con marcas que se guarda (ver articleBlocks.js) y el editor visual.
 * Lo pegado desde Word, Google Docs o una web pasa por el mismo camino: solo sobreviven párrafos,
 * subtítulos, listas, destacados, negritas y enlaces.
 */
const SKIP = new Set(['SCRIPT', 'STYLE', 'META', 'LINK', 'TITLE', 'TEMPLATE', 'IMG', 'SVG', 'VIDEO', 'IFRAME'])
const BLOCK =
  /^(P|DIV|H[1-6]|BLOCKQUOTE|ASIDE|UL|OL|LI|PRE|TABLE|TBODY|THEAD|TR|TD|TH|SECTION|ARTICLE|HEADER|FOOTER|FIGURE|MAIN)$/

function element(tag, ...children) {
  const el = document.createElement(tag)
  el.append(...children)
  return el
}

function inlineNodes(text) {
  return text.split('\n').flatMap((line, i) => [
    ...(i ? [document.createElement('br')] : []),
    ...parseInline(line).map((part) => {
      if (part.type === 'bold') return element('strong', ...inlineNodes(part.text))
      if (part.type === 'link') {
        const link = element('a', part.text)
        link.setAttribute('href', part.href)
        return link
      }
      return document.createTextNode(part.text)
    }),
  ])
}

/** Texto guardado → elementos para el editor. */
export function bodyToNodes(body) {
  return parseArticle(body).map((block) => {
    if (block.items) {
      return element(block.type, ...block.items.map((item) => element('li', ...inlineNodes(item))))
    }
    const tag = { h2: 'h2', highlight: 'blockquote' }[block.type] || 'p'
    return element(tag, ...inlineNodes(block.text))
  })
}

export function normalizeHref(value) {
  const raw = String(value || '').trim()
  if (/^[\w.+-]+@[\w-]+(\.[\w-]+)+$/.test(raw)) return `mailto:${raw}`
  const href = /^(https?:\/\/|mailto:|tel:|\/(?!\/))/i.test(raw)
    ? raw
    : /^[\w-]+(\.[\w-]+)+([/?#]|$)/.test(raw)
      ? `https://${raw}`
      : ''
  return href.replace(/\s/g, '%20').replace(/\(/g, '%28').replace(/\)/g, '%29')
}

function isBold(node, pasted) {
  const weight = pasted ? node.style?.fontWeight : ''
  if (weight) return weight === 'bold' || Number(weight) >= 600
  return node.nodeName === 'B' || node.nodeName === 'STRONG'
}

/** Tramos de texto con su negrita y su enlace. */
function segments(node, pasted, bold = false, href = '') {
  if (node.nodeType === Node.TEXT_NODE) {
    let text = node.data.replace(/\u00a0/g, ' ').replace(/[\u200b\ufeff]/g, '')
    if (pasted) text = text.replace(/\s+/g, ' ')
    return text ? [{ text, bold, href }] : []
  }
  if (node.nodeType !== Node.ELEMENT_NODE || SKIP.has(node.nodeName.toUpperCase())) return []
  if (node.nodeName === 'BR') return [{ text: '\n', bold: false, href: '' }]
  const nextBold = isBold(node, pasted) || (bold && node.style?.fontWeight !== 'normal')
  const nextHref = node.nodeName === 'A' ? normalizeHref(node.getAttribute('href')) : href
  return [...node.childNodes].flatMap((child) => segments(child, pasted, nextBold, nextHref))
}

function linkMark({ text, href }, following) {
  const label = text.replace(/[[\]\n]+/g, ' ')
  const plain = parseInline(href)[0]
  const standsAlone = !following || /^([.,;:!?)]*)(\s|$)/.test(following)
  if (plain?.href === href && (label === plain.text || label === href) && standsAlone) return href
  if (href === `mailto:${label}` && standsAlone) return label
  const [, before, core, after] = label.match(/^(\s*)(.*?)(\s*)$/)
  return core ? `${before}[${core}](${href})${after}` : label
}

function boldMark(text) {
  return text
    .split('\n')
    .map((line) => {
      const [, before, core, after] = line.replace(/\*\*/g, '').match(/^(\s*)(.*?)(\s*)$/)
      return core ? `${before}**${core}**${after}` : line
    })
    .join('\n')
}

function toMarks(list) {
  const merged = []
  for (const part of list) {
    const last = merged.at(-1)
    if (last && last.bold === part.bold && last.href === part.href) last.text += part.text
    else merged.push({ ...part })
  }
  const pieces = merged.map((part, i) => ({
    bold: part.bold,
    text: part.href ? linkMark(part, merged[i + 1]?.text) : part.text,
  }))
  let out = ''
  for (let i = 0; i < pieces.length; ) {
    let run = ''
    const { bold } = pieces[i]
    while (i < pieces.length && pieces[i].bold === bold) run += pieces[i++].text
    out += bold ? boldMark(run) : run
  }
  return out
    .split('\n')
    .map((line) => line.trim())
    .filter(Boolean)
    .join('\n')
}

function hasBlocks(node) {
  return [...node.children].some((child) => BLOCK.test(child.nodeName) || hasBlocks(child))
}

function listItems(list, pasted) {
  return [...list.children].flatMap((li) => {
    if (li.nodeName === 'UL' || li.nodeName === 'OL') return listItems(li, pasted)
    const own = []
    const nested = []
    for (const child of li.childNodes) {
      if (child.nodeName === 'UL' || child.nodeName === 'OL') nested.push(...listItems(child, pasted))
      else own.push(...segments(child, pasted), { text: BLOCK.test(child.nodeName) ? ' ' : '', bold: false, href: '' })
    }
    const text = toMarks(own.filter((s) => s.text)).replace(/\s*\n\s*/g, ' ')
    return text ? [text, ...nested] : nested
  })
}

function collect(root, pasted) {
  const blocks = []
  let run = []
  const push = (type, text) => {
    if (text) blocks.push({ type, text })
  }
  const flush = () => {
    push('p', toMarks(run))
    run = []
  }
  for (const node of root.childNodes) {
    const tag = node.nodeName
    if (node.nodeType === Node.ELEMENT_NODE && (BLOCK.test(tag) || hasBlocks(node))) {
      flush()
      if (tag === 'UL' || tag === 'OL') {
        const items = listItems(node, pasted)
        if (items.length) blocks.push({ type: tag.toLowerCase(), items })
      } else if (/^H[1-6]$/.test(tag)) {
        push('h2', toMarks(segments(node, pasted)).replace(/\*\*/g, '').replace(/\n/g, ' '))
      } else if (tag === 'BLOCKQUOTE' || tag === 'ASIDE') {
        push('highlight', collect(node, pasted).map((b) => b.text ?? b.items.join('\n')).join('\n'))
      } else if (hasBlocks(node)) blocks.push(...collect(node, pasted))
      else push('p', toMarks(segments(node, pasted)))
    } else {
      run.push(...segments(node, pasted))
    }
  }
  flush()
  return blocks
}

/** Contenido del editor (o algo pegado) → texto para guardar. */
export function nodesToBody(root, { pasted = false } = {}) {
  return collect(root, pasted)
    .map((block) => {
      if (block.type === 'h2') return `## ${block.text}`
      if (block.type === 'highlight') return block.text.replace(/^/gm, '> ')
      if (block.type === 'ul') return block.items.map((item) => `- ${item}`).join('\n')
      if (block.type === 'ol') return block.items.map((item, i) => `${i + 1}. ${item}`).join('\n')
      return block.text
    })
    .join('\n\n')
}

export function htmlToBody(html) {
  return nodesToBody(new DOMParser().parseFromString(html, 'text/html').body, { pasted: true })
}
