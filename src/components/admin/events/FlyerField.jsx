import { useRef, useState } from 'react'
import { ImagePlus, Trash2 } from 'lucide-react'
import { uploadMediaImage } from '../../../services/mediaUploadService.js'
import { compressImageFile } from '../../../utils/compressImage.js'
import { getResponsiveMediaImage } from '../../../utils/imageUrl.js'

const HEAVY = 2 * 1024 * 1024
const TYPES = ['image/jpeg', 'image/png', 'image/webp', 'image/gif']

/** Afiche del evento: se elige o se arrastra. */
export function FlyerField({ value, onChange, disabled, onBusy, notify }) {
  const input = useRef(null)
  const [over, setOver] = useState(false)
  const [uploading, setUploading] = useState(false)
  const locked = disabled || uploading
  const image = getResponsiveMediaImage(value, { widths: [480], fallbackWidth: 480 }).src

  async function upload(file) {
    if (locked || !file) return
    if (!TYPES.includes(file.type)) {
      notify('error', 'El afiche tiene que ser una imagen JPG, PNG, WEBP o GIF.')
      return
    }
    setUploading(true)
    onBusy(true)
    try {
      const heavy = file.size > HEAVY && file.type !== 'image/gif'
      onChange(await uploadMediaImage(heavy ? await compressImageFile(file, { maxEdge: 2400, quality: 0.88 }) : file))
    } catch (error) {
      notify('error', `El afiche no se pudo subir. ${error.message}`)
    }
    setUploading(false)
    onBusy(false)
  }

  return (
    <div
      id="ee-flyer"
      tabIndex={-1}
      className={`na-photos na-flyer ${over ? 'is-over' : ''}`}
      onDragOver={(event) => {
        event.preventDefault()
        setOver(true)
      }}
      onDragLeave={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) setOver(false)
      }}
      onDrop={(event) => {
        event.preventDefault()
        setOver(false)
        upload(event.dataTransfer.files[0])
      }}
    >
      {image ? <img src={image} alt="Afiche cargado" /> : null}
      <div>
        <button type="button" className="na-drop" disabled={locked} onClick={() => input.current.click()}>
          <ImagePlus size={24} aria-hidden />
          <span role="status">
            {uploading ? (
              <b>Subiendo…</b>
            ) : (
              <>
                <b>{value ? 'Cambiar afiche' : 'Agregar afiche'}</b>
                <small>Arrastralo acá o elegilo. Se ve completo, vertical u horizontal.</small>
              </>
            )}
          </span>
        </button>
        {value ? (
          <button type="button" className="na-btn na-btn--quiet" disabled={locked} onClick={() => onChange('')}>
            <Trash2 size={16} aria-hidden /> Quitar
          </button>
        ) : null}
      </div>
      <input
        ref={input}
        type="file"
        accept={TYPES.join(',')}
        hidden
        onChange={(event) => {
          upload(event.target.files[0])
          event.target.value = ''
        }}
      />
    </div>
  )
}
