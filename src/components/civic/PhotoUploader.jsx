import { useRef, useState } from 'react'
import { compressImageFile } from '../../utils/compressImage.js'
import { uploadCivicPhoto } from '../../services/civicService.js'

export function PhotoUploader({ value = [], onChange, errorId, invalid }) {
  const inputRef = useRef(null)
  const [progress, setProgress] = useState(0)
  const [busy, setBusy] = useState(false)
  const [localError, setLocalError] = useState('')

  async function addFiles(files) {
    const incoming = [...files].slice(0, 3 - value.length)
    if (!incoming.length) return
    setBusy(true)
    setLocalError('')
    try {
      const urls = [...value]
      for (const file of incoming) {
        const compact = await compressImageFile(file)
        const url = await uploadCivicPhoto(compact, setProgress)
        urls.push(url)
        onChange?.(urls)
      }
    } catch (e) {
      setLocalError(e.message || 'No se pudo adjuntar la foto.')
    } finally {
      setBusy(false)
      setProgress(0)
      if (inputRef.current) inputRef.current.value = ''
    }
  }

  return (
    <div>
      <p className="text-sm font-semibold text-city-ink">Fotos (hasta 3)</p>
      <p className="mt-1 text-[13px] text-city-muted">Desde la cámara o la galería. Se comprimen en el celular y se quita el EXIF.</p>
      <div className="mt-3 flex flex-wrap gap-2">
        {value.map((url) => (
          <div key={url} className="relative h-20 w-20 overflow-hidden rounded-2xl bg-slate-100">
            <img src={url} alt="" className="h-full w-full object-cover" />
            <button
              type="button"
              className="absolute right-1 top-1 flex h-7 w-7 items-center justify-center rounded-full bg-black/70 text-xs text-white"
              onClick={() => onChange?.(value.filter((u) => u !== url))}
              aria-label="Quitar foto"
            >
              ×
            </button>
          </div>
        ))}
        {value.length < 3 ? (
          <button
            type="button"
            onClick={() => inputRef.current?.click()}
            className="flex h-20 min-h-11 w-20 items-center justify-center rounded-2xl border border-dashed border-city-border text-sm font-semibold text-city-muted"
          >
            +
          </button>
        ) : null}
      </div>
      <input
        ref={inputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp,image/*"
        capture="environment"
        multiple
        className="sr-only"
        aria-invalid={invalid || undefined}
        aria-describedby={errorId}
        onChange={(e) => void addFiles(e.target.files || [])}
      />
      {busy ? (
        <p className="mt-2 text-[13px] text-city-muted" aria-live="polite">
          Subiendo foto… {progress}%
        </p>
      ) : null}
      {localError ? <p className="mt-2 text-sm text-red-700">{localError}</p> : null}
    </div>
  )
}
