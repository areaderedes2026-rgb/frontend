import { useEffect, useRef, useState } from 'react'
import { uploadCivicPhoto } from '../../services/civicService.js'
import { compressImageFile } from '../../utils/compressImage.js'
import { NewsIcon } from '../news/NewsIcon.jsx'

const MAX = 3

/** `onAdd(url)` y `onRemove(url)`: mientras sube, el resto del formulario se puede seguir completando. */
export function PhotoUploader({ photos, onAdd, onRemove, onBusy, disabled }) {
  const input = useRef(null)
  const [progress, setProgress] = useState(null)
  const [error, setError] = useState('')
  const busy = progress != null

  useEffect(() => {
    onBusy(busy)
  }, [busy, onBusy])

  async function add(files) {
    const chosen = files.slice(0, MAX - photos.length)
    if (!chosen.length) return
    setError(files.length > chosen.length ? `Se pueden adjuntar hasta ${MAX} fotos.` : '')
    for (const file of chosen) {
      setProgress(0)
      try {
        onAdd(await uploadCivicPhoto(await compressImageFile(file), setProgress))
      } catch (e) {
        setError(e.message)
      }
    }
    setProgress(null)
  }

  return (
    <div>
      <p className="cv-label">
        Fotos <small>Opcional, hasta {MAX}</small>
      </p>
      <div className="cv-photos">
        {photos.map((url, i) => (
          <div key={url} className="cv-photo">
            <img src={url} alt={`Foto ${i + 1} adjunta`} />
            <button type="button" aria-label={`Quitar foto ${i + 1}`} disabled={disabled} onClick={() => onRemove(url)}>
              <span>
                <NewsIcon name="close" size={14} />
              </span>
            </button>
          </div>
        ))}
        {photos.length < MAX ? (
          <button type="button" className="cv-photo cv-photo--add" disabled={busy || disabled} onClick={() => input.current.click()}>
            {busy ? (
              <span role="status">
                Subiendo<b>{progress}%</b>
              </span>
            ) : (
              <>
                <NewsIcon name="photo" size={24} />
                <span>Agregar foto</span>
              </>
            )}
          </button>
        ) : null}
      </div>
      <input
        ref={input}
        type="file"
        accept="image/jpeg,image/png,image/webp"
        multiple
        hidden
        onChange={(event) => {
          add([...event.target.files])
          event.target.value = ''
        }}
      />
      {error ? (
        <p className="cv-error" role="alert">
          {error}
        </p>
      ) : null}
    </div>
  )
}
