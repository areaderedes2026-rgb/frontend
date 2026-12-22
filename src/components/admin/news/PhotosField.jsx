import { useRef, useState } from 'react'
import { ImagePlus, Star, Trash2 } from 'lucide-react'
import { importMediaImageFromUrl, uploadMediaImage } from '../../../services/mediaUploadService.js'
import { compressImageFile } from '../../../utils/compressImage.js'
import { getResponsiveMediaImage } from '../../../utils/imageUrl.js'
import { newKey } from '../../../utils/newsEditorState.js'
import { FocalPoint } from './FocalPoint.jsx'
import { SortableList } from './SortableList.jsx'

const MAX_GALLERY = 20
const HEAVY = 2 * 1024 * 1024

const hasFiles = (event) => [...event.dataTransfer.types].includes('Files')

/** Suma una foto: la primera queda de portada y las demás van a la galería. */
function addPhoto(form, url) {
  if (!form.imageUrl) return { imageUrl: url, coverFocal: '' }
  return { gallery: [...form.gallery, { key: newKey(), url, caption: '', credit: '' }] }
}

/** Cambia la portada por una foto de la galería; la anterior ocupa su lugar. */
function swapCover(form, index) {
  const chosen = form.gallery[index]
  const old = { key: newKey(), url: form.imageUrl, caption: form.coverCaption, credit: form.coverCredit }
  return {
    imageUrl: chosen.url,
    coverCaption: chosen.caption,
    coverCredit: chosen.credit,
    coverFocal: '',
    gallery: form.gallery.flatMap((item, i) => (i !== index ? [item] : form.imageUrl ? [old] : [])),
  }
}

export function PhotosField({ form, update, disabled, onBusy, notify }) {
  const input = useRef(null)
  const [over, setOver] = useState(false)
  const [progress, setProgress] = useState(null)
  const [remote, setRemote] = useState('')
  const { imageUrl, gallery } = form
  const locked = disabled || Boolean(progress)

  async function work(total, task) {
    setProgress({ current: 1, total })
    onBusy(true)
    const failed = []
    for (let i = 0; i < total; i += 1) {
      setProgress({ current: i + 1, total })
      try {
        const url = await task(i)
        update((prev) => addPhoto(prev, url))
      } catch (error) {
        failed.push(error.message)
      }
    }
    setProgress(null)
    onBusy(false)
    if (failed.length) {
      notify('error', `${failed.length === 1 ? 'Una foto no se pudo subir' : `${failed.length} fotos no se pudieron subir`}. ${failed[0]}`)
    }
    return !failed.length
  }

  function upload(list) {
    const images = [...list].filter((file) => file.type.startsWith('image/'))
    const room = MAX_GALLERY - gallery.length + (imageUrl ? 0 : 1)
    if (locked || !images.length) return
    if (images.length > room) notify('error', `Entran hasta ${MAX_GALLERY} fotos en la galería. Se suben las primeras ${room}.`)
    const files = images.slice(0, room)
    if (!files.length) return
    work(files.length, async (i) => {
      const heavy = files[i].size > HEAVY && files[i].type !== 'image/gif'
      return uploadMediaImage(heavy ? await compressImageFile(files[i], { maxEdge: 2400, quality: 0.85 }) : files[i])
    })
  }

  const patchItem = (key, patch) =>
    update((prev) => ({ gallery: prev.gallery.map((item) => (item.key === key ? { ...item, ...patch } : item)) }))

  return (
    <div
      id="ne-photos"
      tabIndex={-1}
      className={`na-photos ${over ? 'is-over' : ''}`}
      onDragOver={(event) => {
        if (!hasFiles(event)) return
        event.preventDefault()
        setOver(true)
      }}
      onDragLeave={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) setOver(false)
      }}
      onDrop={(event) => {
        if (!hasFiles(event)) return
        event.preventDefault()
        setOver(false)
        upload(event.dataTransfer.files)
      }}
    >
      {imageUrl ? (
        <div className="na-cover">
          <FocalPoint
            imageUrl={imageUrl}
            value={form.coverFocal}
            onChange={(coverFocal) => update(() => ({ coverFocal }))}
            disabled={disabled}
          />
          <p className="na-hint">Tocá lo más importante de la foto: queda a la vista en todos los recortes.</p>
          <div className="na-two">
            <label className="na-label">
              Epígrafe
              <input
                className="na-input"
                value={form.coverCaption}
                maxLength={300}
                placeholder="Qué se ve y dónde"
                onChange={(event) => update(() => ({ coverCaption: event.target.value }))}
              />
            </label>
            <label className="na-label">
              Foto de
              <input
                className="na-input"
                value={form.coverCredit}
                maxLength={180}
                placeholder="Nombre o área"
                onChange={(event) => update(() => ({ coverCredit: event.target.value }))}
              />
            </label>
          </div>
          <button
            type="button"
            className="na-btn na-btn--quiet"
            onClick={() => update(() => ({ imageUrl: '', coverCaption: '', coverCredit: '', coverFocal: '' }))}
          >
            <Trash2 size={16} aria-hidden /> Quitar portada
          </button>
        </div>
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
              <b>{imageUrl ? 'Agregar fotos a la galería' : 'Agregar fotos'}</b>
              <small>
                {imageUrl ? 'Podés elegir varias o arrastrarlas acá.' : 'Arrastralas acá o elegilas. La primera queda de portada.'}
              </small>
            </>
          )}
        </span>
      </button>
      <input
        ref={input}
        type="file"
        accept="image/jpeg,image/png,image/webp,image/gif"
        multiple
        hidden
        onChange={(event) => {
          upload(event.target.files)
          event.target.value = ''
        }}
      />

      {gallery.length ? (
        <>
          <h3 className="na-sub">
            Galería <small>{gallery.length === 1 ? '1 foto' : `${gallery.length} fotos`}</small>
          </h3>
          <SortableList
            items={gallery}
            getKey={(item) => item.key}
            getName={(item) => item.caption || 'foto'}
            onChange={(next) => update(() => ({ gallery: next }))}
          >
            {(item, i) => (
              <>
                <img
                  className="na-thumb"
                  src={getResponsiveMediaImage(item.url, { widths: [240], fallbackWidth: 240 }).src}
                  alt=""
                  draggable={false}
                />
                <div className="na-two na-grow">
                  <input
                    className="na-input"
                    aria-label={`Epígrafe de la foto ${i + 1}`}
                    placeholder="Epígrafe"
                    maxLength={300}
                    value={item.caption}
                    onChange={(event) => patchItem(item.key, { caption: event.target.value })}
                  />
                  <input
                    className="na-input"
                    aria-label={`Autor de la foto ${i + 1}`}
                    placeholder="Foto de"
                    maxLength={180}
                    value={item.credit}
                    onChange={(event) => patchItem(item.key, { credit: event.target.value })}
                  />
                </div>
                <div className="na-row-actions">
                  <button
                    type="button"
                    className="na-icon"
                    aria-label={`Usar la foto ${i + 1} de portada`}
                    title="Usar de portada"
                    onClick={() => update((prev) => swapCover(prev, i))}
                  >
                    <Star size={18} aria-hidden />
                  </button>
                  <button
                    type="button"
                    className="na-icon"
                    aria-label={`Quitar la foto ${i + 1}`}
                    title="Quitar"
                    onClick={() => update((prev) => ({ gallery: prev.gallery.filter((g) => g.key !== item.key) }))}
                  >
                    <Trash2 size={18} aria-hidden />
                  </button>
                </div>
              </>
            )}
          </SortableList>
        </>
      ) : null}

      <details className="na-more">
        <summary>Traer una foto desde un enlace</summary>
        <div className="na-inline">
          <input
            className="na-input"
            inputMode="url"
            aria-label="Enlace de la foto"
            placeholder="https://…"
            value={remote}
            onChange={(event) => setRemote(event.target.value)}
          />
          <button
            type="button"
            className="na-btn"
            disabled={locked || !remote.trim() || gallery.length >= MAX_GALLERY}
            onClick={async () => {
              if (await work(1, () => importMediaImageFromUrl(remote))) setRemote('')
            }}
          >
            Traer
          </button>
        </div>
      </details>
    </div>
  )
}
