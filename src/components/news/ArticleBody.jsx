import { parseArticle, parseInline } from '../../utils/articleBlocks.js'

function Inline({ text }) {
  return parseInline(text).map((part, i) => {
    if (part.type === 'bold') {
      return (
        <strong key={i}>
          <Inline text={part.text} />
        </strong>
      )
    }
    if (part.type === 'link') {
      const external = /^https?:/.test(part.href)
      return (
        <a key={i} href={part.href} {...(external ? { target: '_blank', rel: 'noreferrer' } : {})}>
          {part.text}
        </a>
      )
    }
    return part.text
  })
}

function Block({ block, lead }) {
  if (block.type === 'h2') {
    return (
      <h2>
        <Inline text={block.text} />
      </h2>
    )
  }
  if (block.type === 'highlight') {
    return (
      <aside className="nt-hl" aria-label="Destacado">
        <small aria-hidden="true">Destacado</small>
        <Inline text={block.text} />
      </aside>
    )
  }
  if (block.type === 'ul' || block.type === 'ol') {
    const List = block.type
    return (
      <List>
        {block.items.map((item, i) => (
          <li key={i}>
            <Inline text={item} />
          </li>
        ))}
      </List>
    )
  }
  return (
    <p className={lead ? 'nt-lead' : undefined}>
      <Inline text={block.text} />
    </p>
  )
}

/**
 * Cuerpo de la nota. `children` (la galería) va antes del último párrafo, como en el diseño;
 * en notas de menos de tres bloques queda al final.
 */
export function ArticleBody({ body, highlightText, children }) {
  const blocks = parseArticle(body)
  const highlight = String(highlightText || '').trim()
  if (highlight && !blocks.some((b) => b.type === 'highlight')) {
    blocks.splice(Math.min(2, blocks.length), 0, { type: 'highlight', text: highlight })
  }
  const lead = blocks[0]?.type === 'p' && /^[\p{L}¿¡]/u.test(blocks[0].text) && blocks[0].text.length > 140
  const closing = blocks.length >= 3 && blocks.at(-1).type === 'p' && blocks.at(-2).type !== 'h2'
  const split = closing ? blocks.length - 1 : blocks.length

  return (
    <div className="nt-text">
      {blocks.slice(0, split).map((block, i) => (
        <Block key={i} block={block} lead={i === 0 && lead} />
      ))}
      {children}
      {blocks.slice(split).map((block, i) => (
        <Block key={i} block={block} />
      ))}
    </div>
  )
}
