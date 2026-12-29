import { useState } from 'react'
import { workDay } from '../../data/worksCatalog.js'
import { NewsCoverMedia } from '../news/NewsCoverMedia.jsx'

const FIRST = 4

/** Partes de avance, del más nuevo al más viejo. */
export function WorkUpdates({ updates, onOpen }) {
  const [all, setAll] = useState(false)
  const shown = all ? updates : updates.slice(0, FIRST)
  return (
    <section aria-labelledby="ob-avances">
      <h2 id="ob-avances">Cómo viene avanzando</h2>
      <ol className="ob-tl">
        {shown.map((update) => {
          const photos = (update.photos || []).map((url) => ({ url, caption: update.note }))
          return (
            <li key={update.id}>
              <p className="ob-tl__when">
                <time dateTime={update.occurredAt}>{workDay(update.occurredAt)}</time>
                {update.progress != null ? <b>{update.progress}%</b> : null}
              </p>
              {update.note ? <p>{update.note}</p> : null}
              {photos.length ? (
                <div className="ob-tl__photos">
                  {photos.map((photo, i) => (
                    <button key={photo.url} type="button" aria-label={`Ampliar foto ${i + 1} de ${photos.length}`} onClick={() => onOpen(photos, i)}>
                      <NewsCoverMedia imageUrl={photo.url} className="nt-fill" imgClassName="nt-zoom" sizes="160px" iconScale="sm" />
                    </button>
                  ))}
                </div>
              ) : null}
            </li>
          )
        })}
      </ol>
      {updates.length > shown.length ? (
        <button type="button" className="nt-btn ob-btn--line" onClick={() => setAll(true)}>
          Ver los {updates.length} avances
        </button>
      ) : null}
    </section>
  )
}
