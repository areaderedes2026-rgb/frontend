import { useRef, useState } from 'react'
import { ImagePlus, Trash2 } from 'lucide-react'
import { uploadMediaImage } from '../../../services/mediaUploadService.js'
import { compressImageFile } from '../../../utils/compressImage.js'
import { getResponsiveMediaImage } from '../../../utils/imageUrl.js'
import { SortableList } from '../news/SortableList.jsx'

const HEAVY = 2 * 1024 * 1024
const TYPES = ['image/jpeg', 'image/png', 'image/webp', 'image/gif']

/**
 * Varias fotos: se eligen o se arrastran, y se ordenan. `onChange` recibe una función sobre la lista.
 * Con `captions` ({ url: texto }) y `onCaption(url, texto)`, cada una lleva su epígrafe.
 */
export function PhotoListField({ id, photos, max, disabled, onChange, onBusy, notify, captions, onCaption }) {
  const input = useRef(null)
  const [over, setOver] = useState(false)
  const [progress, setProgress] = useState(null)
  const room = max - photos.length
  const locked = disabled || Boolean(progress) || room <= 0

  async function upload(list) {
    const images = [...list].filter((file) => TYPES.includes(file.type))
    if (locked || !list.length) return
    if (!images.length) {
      notify('error', 'Tienen que ser imágenes JPG, PNG, WEBP o GIF.')
      return
    }
    const files = images.slice(0, room)
    const failed = []
    onBusy(true)
    for (const [i, file] of files.entries()) {
      setProgress({ current: i + 1, total: files.length })
      try {
        const heavy = file.size > HEAVY && file.type !== 'image/gif'
        const url = await uploadMediaImage(heavy ? await compressImageFile(file, { maxEdge: 2400, quality: 0.85 }) : file)
        onChange((prev) => (prev.includes(url) ? prev : [...prev, url]))
      } catch (error) {
        failed.push(error.message)
      }
    }
    setProgress(null)
    onBusy(false)
    if (failed.length) {
      notify('error', `${failed.length === 1 ? 'Una foto no se pudo subir' : `${failed.length} fotos no se pudieron subir`}. ${failed[0]}`)
    } else if (images.length > room) {
      notify('error', `Entran hasta ${max} fotos: se subieron las primeras ${room}.`)
    }
  }

  return (
    <div
      id={id}
      tabIndex={-1}
      className={`na-photos ${over ? 'is-over' : ''}`}
      onDragOver={(event) => {
        if (![...event.dataTransfer.types].includes('Files')) return
        event.preventDefault()
        setOver(true)
      }}
      onDragLeave={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) setOver(false)
      }}
      onDrop={(event) => {
        if (![...event.dataTransfer.types].includes('Files')) return
        event.preventDefault()
        setOver(false)
        upload(event.dataTransfer.files)
      }}
    >
      {photos.length ? (
        <SortableList items={photos} getKey={(url) => url} getName={(url) => `foto ${photos.indexOf(url) + 1}`} onChange={(next) => onChange(() => next)}>
          {(url, i) => (
            <>
              <img className="na-thumb" src={getResponsiveMediaImage(url, { widths: [240], fallbackWidth: 240 }).src} alt="" draggable={false} />
              {onCaption ? (
                <input className="na-input" maxLength={160} aria-label={`Epígrafe de la foto ${i + 1}`} placeholder="Epígrafe (opcional)" value={captions[url] || ''} onChange={(event) => onCaption(url, event.target.value)} />
              ) : (
                <span className="na-grow na-hint">Foto {i + 1}</span>
              )}
              <button
                type="button"
                className="na-icon"
                aria-label={`Quitar la foto ${i + 1}`}
                title="Quitar"
                disabled={disabled}
                onClick={() => onChange((prev) => prev.filter((other) => other !== url))}
              >
                <Trash2 size={18} aria-hidden />
              </button>
            </>
          )}
        </SortableList>
      ) : null}
      <button type="button" className="na-drop" disabled={locked} onClick={() => input.current.click()}>
        <ImagePlus size={24} aria-hidden />
        <span role="status">
          {progress ? (
            <b>
              Subiendo {progress.current} de {progress.total}…
            </b>
          ) : (
            <>
              <b>{photos.length ? 'Agregar más fotos' : 'Agregar fotos'}</b>
              <small>{room > 0 ? `Podés elegir varias o arrastrarlas. Entran hasta ${max}.` : `Ya están las ${max} que entran.`}</small>
            </>
          )}
        </span>
      </button>
      <input
        ref={input}
        type="file"
        accept={TYPES.join(',')}
        multiple
        hidden
        onChange={(event) => {
          upload([...event.target.files])
          event.target.value = ''
        }}
      />
    </div>
  )
}
