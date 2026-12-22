import { useLayoutEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { X } from 'lucide-react'
import { useModalDialog } from '../../../hooks/useModalDialog.js'
import { getResponsiveMediaImage } from '../../../utils/imageUrl.js'
import { ArticleBody } from '../../news/ArticleBody.jsx'
import { ArticleCover } from '../../news/ArticleCover.jsx'
import { ArticleHeader, NewsTags } from '../../news/ArticleHeader.jsx'
import { Gallery } from '../../news/Gallery.jsx'
import { NewsDocumentViewer } from '../../news/NewsDocumentViewer.jsx'
import '../../news/noticias.css'

const VIEWS = [
  { id: 'desktop', label: 'Escritorio', width: 1280 },
  { id: 'mobile', label: 'Celular', width: 390 },
  { id: 'whatsapp', label: 'WhatsApp' },
]
const nothing = () => {}

/** La nota con los mismos componentes del sitio público. */
function Article({ news }) {
  const topics = [...(news.category ? [{ slug: news.categorySlug, name: news.category }] : []), ...news.tags]
  return (
    <div className="nt nt-note">
      <div className="nt-w">
        <ArticleHeader news={news} onShare={nothing} />
        <ArticleCover news={news} />
        <div className="nt-body">
          <div />
          <div className="nt-art">
            <ArticleBody body={news.body}>
              <Gallery items={news.galleryItems} onOpen={nothing} />
            </ArticleBody>
            <NewsDocumentViewer attachments={news.attachments} />
            {topics.length ? (
              <div className="nt-end">
                <h2>Temas</h2>
                <div className="nt-tags">
                  <NewsTags tags={topics} />
                </div>
              </div>
            ) : null}
          </div>
          <aside className="nt-side" />
        </div>
      </div>
    </div>
  )
}

/** Un marco con su propio ancho: así valen los mismos cortes de pantalla que en el sitio. */
function DeviceFrame({ width, title, children }) {
  const box = useRef(null)
  const [body, setBody] = useState(null)
  const [size, setSize] = useState(null)

  useLayoutEffect(() => {
    const observer = new ResizeObserver(([entry]) => {
      const scale = Math.min(1, entry.contentRect.width / width)
      setSize({ scale, height: entry.contentRect.height / scale })
    })
    observer.observe(box.current)
    return () => observer.disconnect()
  }, [width])

  function onLoad(event) {
    const doc = event.currentTarget.contentDocument
    for (const node of document.querySelectorAll('link[rel="stylesheet"], style')) {
      doc.head.append(doc.importNode(node, true))
    }
    setBody(doc.body)
  }

  return (
    <div ref={box} className="na-frame" style={{ maxWidth: width }}>
      <iframe
        title={title}
        srcDoc="<!doctype html><html lang='es'><head><base target='_blank'></head><body></body></html>"
        onLoad={onLoad}
        style={size ? { width, height: size.height, transform: `scale(${size.scale})` } : { width }}
      />
      {body
        ? createPortal(
            // Es una muestra: los enlaces y botones no hacen nada.
            <div
              onClickCapture={(event) => {
                event.preventDefault()
                event.stopPropagation()
              }}
            >
              {children}
            </div>,
            body,
          )
        : null}
    </div>
  )
}

function WhatsappMessage({ news }) {
  const image = getResponsiveMediaImage(news.imageUrl, { widths: [640], fallbackWidth: 640 }).src
  const { host } = window.location
  return (
    <div className="na-wa">
      <div className="na-wa__bubble">
        <div className="na-wa__card">
          {image ? <img src={image} alt="" /> : null}
          <div>
            <b>{news.seoTitle || news.title || 'Sin título'}</b>
            <p>{news.seoDescription || news.summary}</p>
            <small>{host}</small>
          </div>
        </div>
        <p className="na-wa__link">{`${host}/noticias/${news.id === 'previa' ? '' : `${news.id}-`}${news.slug}`}</p>
      </div>
      {!image ? <p className="na-hint">Con una foto de portada el mensaje se ve mucho mejor.</p> : null}
    </div>
  )
}

export function NewsPreview({ news, onClose }) {
  const ref = useRef(null)
  const [view, setView] = useState(() => (window.innerWidth < 768 ? 'mobile' : 'desktop'))
  useModalDialog(ref, true)
  const { width, label } = VIEWS.find((v) => v.id === view)

  return (
    <dialog
      ref={ref}
      className="na-preview"
      aria-label="Vista previa de la nota"
      onCancel={(event) => {
        event.preventDefault()
        onClose()
      }}
    >
      <header>
        <div className="na-seg" role="group" aria-label="Dónde se ve">
          {VIEWS.map((v) => (
            <button key={v.id} type="button" aria-pressed={v.id === view} onClick={() => setView(v.id)}>
              {v.label}
            </button>
          ))}
        </div>
        <button type="button" className="na-icon" aria-label="Cerrar vista previa" onClick={onClose}>
          <X size={22} aria-hidden />
        </button>
      </header>
      {view === 'whatsapp' ? (
        <WhatsappMessage news={news} />
      ) : (
        <DeviceFrame key={view} width={width} title={`La nota en ${label.toLowerCase()}`}>
          <Article news={news} />
        </DeviceFrame>
      )}
    </dialog>
  )
}
