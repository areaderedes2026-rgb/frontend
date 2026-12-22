import { useCallback, useRef } from 'react'
import {
  GalleryImageUploadField,
} from './GalleryImageUploadField.jsx'
import { SingleImageUploadField } from './SingleImageUploadField.jsx'
import { inputClass, labelClass } from '../ui/formStyles.js'

const MAX_GALLERY = 20

/**
 * Campos de imagen para noticias y otros formularios (portada + galería).
 * Usa los mismos componentes probados en modales de admin.
 */
export function NewsImageFields({
  imageUrl,
  onImageUrlChange,
  galleryUrls,
  onGalleryUrlsChange,
  galleryItems,
  onGalleryItemsChange,
  coverCaption = '',
  onCoverCaptionChange,
  coverCredit = '',
  onCoverCreditChange,
  coverFocal = '',
  onCoverFocalChange,
  className = '',
  coverLabel = 'Imagen de portada',
  coverHelp = 'JPEG, PNG, WebP o GIF · máx. 5 MB.',
  galleryLabel = 'Galería de imágenes',
  galleryHelpText,
  maxGallery = MAX_GALLERY,
  disabled = false,
  /** Propaga toasts al padre (p. ej. modal de lugares turísticos). */
  onNotify,
  /** `true` mientras sube o importa (portada o galería). */
  onBusyChange,
}) {
  const galleryCap = Math.min(Math.max(1, Number(maxGallery) || MAX_GALLERY), 40)
  const galleryHelp =
    galleryHelpText ??
    `Hasta ${galleryCap} imágenes adicionales. Aparecen debajo del texto en la noticia pública.`

  const busyRef = useRef({ cover: false, gallery: false })

  const syncBusy = useCallback(() => {
    onBusyChange?.(busyRef.current.cover || busyRef.current.gallery)
  }, [onBusyChange])

  const handleCoverBusy = useCallback(
    (busy) => {
      busyRef.current.cover = busy
      syncBusy()
    },
    [syncBusy],
  )

  const handleGalleryBusy = useCallback(
    (busy) => {
      busyRef.current.gallery = busy
      syncBusy()
    },
    [syncBusy],
  )

  return (
    <div className={`space-y-7 ${className}`.trim()}>
      <SingleImageUploadField
        label={coverLabel}
        helpText={coverHelp}
        value={imageUrl || ''}
        onChange={(url) => onImageUrlChange(url ? url : null)}
        kind="cover"
        disabled={disabled}
        onNotify={onNotify}
        onBusyChange={handleCoverBusy}
      />
      {onCoverCaptionChange ? (
        <label className={labelClass}>
          Epígrafe de portada
          <input
            className={inputClass}
            value={coverCaption}
            onChange={(e) => onCoverCaptionChange(e.target.value)}
            disabled={disabled}
            maxLength={300}
          />
        </label>
      ) : null}
      {onCoverCreditChange ? (
        <label className={labelClass}>
          Crédito fotográfico
          <input
            className={inputClass}
            value={coverCredit}
            onChange={(e) => onCoverCreditChange(e.target.value)}
            disabled={disabled}
            maxLength={180}
          />
        </label>
      ) : null}
      {onCoverFocalChange ? (
        <label className={labelClass}>
          Punto focal (x,y de 0 a 1)
          <input
            className={inputClass}
            value={coverFocal}
            onChange={(e) => onCoverFocalChange(e.target.value)}
            disabled={disabled}
            placeholder="0.5,0.35"
          />
        </label>
      ) : null}
      <GalleryImageUploadField
        label={galleryLabel}
        helpText={galleryHelp}
        urls={Array.isArray(galleryUrls) ? galleryUrls : []}
        onChange={(urls) => {
          onGalleryUrlsChange(urls)
          if (onGalleryItemsChange) {
            const prev = Array.isArray(galleryItems) ? galleryItems : []
            onGalleryItemsChange(
              urls.map((url) => {
                const found = prev.find((item) => item.url === url)
                return found || { url, caption: '', credit: '' }
              }),
            )
          }
        }}
        maxItems={galleryCap}
        disabled={disabled}
        onNotify={onNotify}
        onBusyChange={handleGalleryBusy}
      />
      {onGalleryItemsChange && Array.isArray(galleryItems)
        ? galleryItems.map((item, i) => (
            <div key={`${item.url}-${i}`} className="grid gap-2 rounded-xl border border-slate-200 p-3 sm:grid-cols-2">
              <label className={labelClass}>
                Epígrafe {i + 1}
                <input
                  className={inputClass}
                  value={item.caption || ''}
                  onChange={(e) => {
                    const next = galleryItems.map((g, idx) =>
                      idx === i ? { ...g, caption: e.target.value } : g,
                    )
                    onGalleryItemsChange(next)
                  }}
                  disabled={disabled}
                />
              </label>
              <label className={labelClass}>
                Crédito {i + 1}
                <input
                  className={inputClass}
                  value={item.credit || ''}
                  onChange={(e) => {
                    const next = galleryItems.map((g, idx) =>
                      idx === i ? { ...g, credit: e.target.value } : g,
                    )
                    onGalleryItemsChange(next)
                  }}
                  disabled={disabled}
                />
              </label>
            </div>
          ))
        : null}
    </div>
  )
}
