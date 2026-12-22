import { useCallback, useState } from 'react'

/**
 * Fondo borroso + imagen con fade. La descarga la maneja el navegador (`loading="lazy"`):
 * solo se piden las imágenes cercanas a la pantalla. Si una falla, queda el fondo borroso.
 */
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
  const [loadedSrc, setLoadedSrc] = useState('')
  const ready = Boolean(src) && loadedSrc === src

  const checkCached = useCallback(
    (node) => {
      if (node?.complete && node.naturalWidth > 0) setLoadedSrc(src)
    },
    [src],
  )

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
      {src ? (
        <img
          key={src}
          ref={checkCached}
          loading={priority ? 'eager' : 'lazy'}
          fetchPriority={priority ? 'high' : 'auto'}
          sizes={sizes}
          srcSet={srcSet || undefined}
          src={src}
          alt={alt}
          width={width}
          height={height}
          onLoad={() => setLoadedSrc(src)}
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
