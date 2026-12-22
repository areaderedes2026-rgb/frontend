import { useEffect, useRef, useState } from 'react'
import { Bold, Heading2, Link2, List, ListOrdered, Quote, Redo2, Undo2 } from 'lucide-react'
import { bodyToNodes, htmlToBody, nodesToBody, normalizeHref } from '../../../utils/articleHtml.js'

const exec = (command, value) => document.execCommand(command, false, value)

function toHtml(nodes) {
  const box = document.createElement('div')
  box.append(...nodes)
  return box.innerHTML
}

/** Chrome crea la lista adentro del párrafo; ahí todo lo que sigue quedaría mal anidado. */
function liftLists(root) {
  const selection = document.getSelection()
  const { anchorNode, anchorOffset, focusNode, focusOffset } = selection
  let moved = false
  for (const list of root.querySelectorAll('p > ul, p > ol')) {
    list.parentElement.replaceWith(...list.parentElement.childNodes)
    moved = true
  }
  if (moved && anchorNode) selection.setBaseAndExtent(anchorNode, anchorOffset, focusNode, focusOffset)
}

/** Formato donde está el cursor en este momento, o null si está fuera del texto. */
function readFormat(root) {
  const { anchorNode } = document.getSelection()
  if (!anchorNode || !root?.contains(anchorNode)) return null
  const el = anchorNode.nodeType === Node.ELEMENT_NODE ? anchorNode : anchorNode.parentElement
  const inside = (selector) => {
    const found = el.closest(selector)
    return found && root.contains(found) && found !== root ? found : null
  }
  return {
    block: ['H2', 'BLOCKQUOTE', 'UL', 'OL'].find((tag) => inside(tag)) || 'P',
    bold: Boolean(inside('b,strong')),
    link: inside('a')?.getAttribute('href') || '',
  }
}

function ToolButton({ icon, label, active, onRun, ...props }) {
  const Icon = icon
  return (
    <button
      type="button"
      className="na-tool"
      aria-label={label}
      title={label}
      aria-pressed={active}
      // Sin esto el texto pierde la selección antes de aplicar el formato.
      onMouseDown={(event) => event.preventDefault()}
      onClick={onRun}
      {...props}
    >
      <Icon size={19} aria-hidden />
    </button>
  )
}

/**
 * Texto de la nota tal como se va a leer. Guarda el formato simple de articleBlocks.js.
 * `initialValue` se lee al montar: para reemplazar el contenido hay que cambiar la `key`.
 */
export function RichTextEditor({ id, initialValue, onChange, disabled, label, placeholder }) {
  const ref = useRef(null)
  const savedRange = useRef(null)
  const [format, setFormat] = useState({ block: 'P' })
  const [link, setLink] = useState(null)
  const [empty, setEmpty] = useState(!initialValue.trim())

  const first = useRef(initialValue)
  useEffect(() => {
    const nodes = bodyToNodes(first.current)
    ref.current.replaceChildren(...nodes)
    if (!nodes.length) ref.current.innerHTML = '<p><br></p>'
    exec('defaultParagraphSeparator', 'p')
  }, [])

  useEffect(() => {
    function onSelection() {
      const next = readFormat(ref.current)
      if (next) setFormat(next)
    }
    document.addEventListener('selectionchange', onSelection)
    return () => document.removeEventListener('selectionchange', onSelection)
  }, [])

  function emit() {
    const root = ref.current
    // Al borrar todo, el navegador puede dejar el editor sin párrafo donde escribir.
    if (!root.firstElementChild) {
      exec('formatBlock', 'P')
    }
    const body = nodesToBody(root)
    setEmpty(!body && !root.querySelector('h2,blockquote,ul,ol'))
    onChange(body)
  }

  function run(command, value) {
    ref.current.focus()
    exec(command, value)
    emit()
  }

  // Se lee del cursor y no de `format`, que llega un dibujo tarde si se escribe rápido.
  const blockNow = () => readFormat(ref.current)?.block || 'P'

  // Un destacado vacío no se convierte directamente en otro bloque.
  function leaveQuote() {
    if (blockNow() === 'BLOCKQUOTE') exec('outdent')
  }

  function setBlock(tag) {
    ref.current.focus()
    const block = blockNow()
    if (block === 'UL') exec('insertUnorderedList')
    if (block === 'OL') exec('insertOrderedList')
    leaveQuote()
    exec('formatBlock', block === tag ? 'P' : tag)
    emit()
  }

  function setList(tag) {
    ref.current.focus()
    leaveQuote()
    if (blockNow() === 'H2') exec('formatBlock', 'P')
    exec(tag === 'UL' ? 'insertUnorderedList' : 'insertOrderedList')
    liftLists(ref.current)
    emit()
  }

  function openLink() {
    const selection = document.getSelection()
    if (!ref.current.contains(selection.anchorNode)) ref.current.focus()
    savedRange.current = selection.rangeCount ? selection.getRangeAt(0).cloneRange() : null
    setLink({ href: readFormat(ref.current)?.link || '', error: '' })
  }

  function applyLink(remove) {
    const href = remove ? '' : normalizeHref(link.href)
    if (!remove && !href) {
      setLink({ ...link, error: 'Revisá la dirección. Ejemplo: https://trancas.gob.ar' })
      return
    }
    const root = ref.current
    const selection = document.getSelection()
    root.focus()
    selection.removeAllRanges()
    if (savedRange.current) selection.addRange(savedRange.current)
    const node = selection.anchorNode
    const current = (node?.nodeType === Node.ELEMENT_NODE ? node : node?.parentElement)?.closest('a')
    if (current && root.contains(current) && selection.isCollapsed) selection.selectAllChildren(current)
    if (remove) exec('unlink')
    else if (selection.isCollapsed) {
      const a = document.createElement('a')
      a.setAttribute('href', href)
      a.textContent = href.replace(/^(https?:\/\/(www\.)?|mailto:|tel:)/, '')
      exec('insertHTML', `${a.outerHTML}&nbsp;`)
    } else exec('createLink', href)
    setLink(null)
    emit()
  }

  function onKeyDown(event) {
    if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k') {
      event.preventDefault()
      openLink()
      return
    }
    if (event.key !== 'Enter' || event.shiftKey || !['H2', 'BLOCKQUOTE'].includes(blockNow())) return
    // Después de un subtítulo o un destacado se sigue con un párrafo común.
    event.preventDefault()
    exec('insertParagraph')
    leaveQuote()
    exec('formatBlock', 'P')
    emit()
  }

  function onPaste(event) {
    event.preventDefault()
    const html = event.clipboardData.getData('text/html')
    const body = html ? htmlToBody(html) : event.clipboardData.getData('text/plain')
    if (!body.trim()) return
    const nodes = bodyToNodes(body)
    const single = nodes.length === 1 && nodes[0].nodeName === 'P'
    exec('insertHTML', single ? nodes[0].innerHTML : toHtml(nodes))
    emit()
  }

  return (
    <div className="na-rte" data-disabled={disabled || undefined}>
      <div className="na-tools" role="toolbar" aria-label="Formato del texto">
        <ToolButton icon={Heading2} label="Subtítulo" active={format.block === 'H2'} onRun={() => setBlock('H2')} />
        <ToolButton icon={Bold} label="Negrita (Ctrl+B)" active={Boolean(format.bold)} onRun={() => run('bold')} />
        <ToolButton icon={Link2} label="Enlace (Ctrl+K)" active={Boolean(format.link)} onRun={openLink} />
        <ToolButton icon={List} label="Lista" active={format.block === 'UL'} onRun={() => setList('UL')} />
        <ToolButton icon={ListOrdered} label="Lista numerada" active={format.block === 'OL'} onRun={() => setList('OL')} />
        <ToolButton icon={Quote} label="Destacado" active={format.block === 'BLOCKQUOTE'} onRun={() => setBlock('BLOCKQUOTE')} />
        <span className="na-tools__gap" />
        <ToolButton icon={Undo2} label="Deshacer" onRun={() => run('undo')} />
        <ToolButton icon={Redo2} label="Rehacer" onRun={() => run('redo')} />
      </div>
      {link ? (
        <div className="na-link" role="group" aria-label="Enlace">
          <input
            className="na-input"
            autoFocus
            inputMode="url"
            aria-label="Dirección del enlace"
            placeholder="https://… o un correo"
            value={link.href}
            onChange={(event) => setLink({ href: event.target.value, error: '' })}
            onKeyDown={(event) => {
              if (event.key === 'Escape') setLink(null)
              if (event.key !== 'Enter') return
              event.preventDefault()
              applyLink()
            }}
          />
          <button type="button" className="na-btn na-btn--ink" onClick={() => applyLink()}>
            Aplicar
          </button>
          {format.link ? (
            <button type="button" className="na-btn" onClick={() => applyLink(true)}>
              Quitar
            </button>
          ) : null}
          <button type="button" className="na-btn" onClick={() => setLink(null)}>
            Cancelar
          </button>
          {link.error ? (
            <p className="na-error" role="alert">
              {link.error}
            </p>
          ) : null}
        </div>
      ) : null}
      <div
        id={id}
        ref={ref}
        className={`na-rte__text ${empty ? 'is-empty' : ''}`}
        contentEditable={!disabled}
        suppressContentEditableWarning
        role="textbox"
        aria-multiline="true"
        aria-label={label}
        data-placeholder={placeholder}
        spellCheck
        onInput={emit}
        onKeyDown={onKeyDown}
        onPaste={onPaste}
        onDrop={(event) => event.preventDefault()}
      />
    </div>
  )
}
