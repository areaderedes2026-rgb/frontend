import { useEffect, useState } from 'react'

function decodeImage(src, srcSet, sizes) {
  return new Promise((resolve) => {
    if (!src) {
      resolve(false)
      return
    }
    const img = new Image()
    if (srcSet) img.srcset = srcSet
    if (sizes) img.sizes = sizes
    img.decoding = 'async'
    img.src = src
    const done = () => resolve(true)
    const fail = () => resolve(false)
    if (typeof img.decode === 'function') {
      img.decode().then(done).catch(done)
    } else {
      img.onload = done
      img.onerror = fail
    }
  })
}

export function ProgressiveImage({
  src,
  srcSet,
  sizes,
  blurSrc,
  alt = '',
  className = '',
  width,
  height,
  priority = false,
  objectPosition = 'center',
  kenBurns = false,
  readyClassName = '',
}) {
  const [ready, setReady] = useState(false)
  const [shownSrc, setShownSrc] = useState('')

  useEffect(() => {
    let cancelled = false
    setReady(false)
    if (!src) {
      setShownSrc('')
      return undefined
    }
    if (priority && typeof document !== 'undefined') {
      const link = document.createElement('link')
      link.rel = 'preload'
      link.as = 'image'
      link.href = src
      if (srcSet) link.setAttribute('imagesrcset', srcSet)
      if (sizes) link.setAttribute('imagesizes', sizes)
      link.fetchPriority = 'high'
      document.head.appendChild(link)
    }
    decodeImage(src, srcSet, sizes).then(() => {
      if (cancelled) return
      setShownSrc(src)
      requestAnimationFrame(() => setReady(true))
    })
    return () => {
      cancelled = true
    }
  }, [priority, sizes, src, srcSet])

  if (!src && !blurSrc) return null

  return (
    <span className="absolute inset-0 block overflow-hidden">
      {blurSrc ? (
        <img
          src={blurSrc}
          alt=""
          aria-hidden
          width={width}
          height={height}
          className={`absolute inset-0 h-full w-full scale-105 object-cover ${className}`}
          style={{ objectPosition }}
        />
      ) : (
        <span className="city-media-skeleton absolute inset-0" aria-hidden />
      )}
      {shownSrc ? (
        <img
          src={shownSrc}
          srcSet={srcSet || undefined}
          sizes={sizes}
          alt={alt}
          width={width}
          height={height}
          loading={priority ? 'eager' : 'lazy'}
          fetchPriority={priority ? 'high' : 'auto'}
          decoding="async"
          className={`absolute inset-0 h-full w-full object-cover transition-[opacity,transform] duration-500 ease-[cubic-bezier(.22,1,.36,1)] motion-reduce:duration-200 ${
            ready ? `opacity-100 ${readyClassName || 'scale-100'}` : 'scale-[1.04] opacity-0'
          } ${kenBurns && ready ? 'city-ken-burns' : ''} ${className}`}
          style={{ objectPosition }}
        />
      ) : null}
    </span>
  )
}
