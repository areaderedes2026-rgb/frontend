import { useRef, useState } from 'react'
import { FileText, Trash2, Upload } from 'lucide-react'
import { uploadMediaPdf } from '../../../services/mediaUploadService.js'
import { OFFICE_CONTACT } from '../../../utils/governmentEditorState.js'
import { DocumentPreviewDialog } from '../../news/NewsDocumentViewer.jsx'
import { FlyerField } from '../events/FlyerField.jsx'

const MAX_PDF = 10 * 1024 * 1024

/** Un campo con su nombre. `rows` lo vuelve de varios renglones. */
export function Field({ label, rows, title, ...props }) {
  const Tag = rows ? 'textarea' : 'input'
  return (
    <label className="na-label">
      {label}
      <Tag className={`na-input ${title ? 'na-title' : ''}`} {...(rows ? { rows } : {})} {...props} />
    </label>
  )
}

export function ShowCheck({ checked, onChange, children = 'Mostrar en el sitio' }) {
  return (
    <label className="na-check">
      <input type="checkbox" checked={checked} onChange={(event) => onChange(event.target.checked)} />
      <span>
        <b>{children}</b>
      </span>
    </label>
  )
}

/** Título y bajada de la página. */
export function HeadCard({ form, on }) {
  return (
    <section className="na-card">
      <h2>Encabezado de la página</h2>
      <Field label="Título" maxLength={180} value={form.heroTitle} onChange={on('heroTitle')} />
      <Field label="Bajada (opcional)" rows={2} maxLength={1200} value={form.heroSubtitle} placeholder="Una frase que se lee debajo del título" onChange={on('heroSubtitle')} />
    </section>
  )
}

/** Nombre, cargo, presentación y foto de quien encabeza la página. `keys`: nombres de esos cuatro campos. */
export function LeaderCards({ form, on, patch, upload, keys, heading, nameId = 'go-name', roleHint, bioMax = 2500 }) {
  const [name, role, bio, photo] = keys
  return (
    <section className="na-card">
      <h2>{heading}</h2>
      <div className="na-two na-two--stack">
        <Field label="Nombre" id={nameId} maxLength={140} value={form[name]} onChange={on(name)} />
        <Field label="Cargo" maxLength={180} value={form[role]} placeholder={roleHint} onChange={on(role)} />
      </div>
      <Field label="Presentación (opcional)" rows={6} maxLength={bioMax} value={form[bio]} onChange={on(bio)} />
      <FlyerField
        id="go-photo"
        noun="foto"
        hint="Cualquier foto donde se vea bien la cara: se recorta sola."
        value={form[photo]}
        onChange={(url) => patch({ [photo]: url })}
        disabled={upload.disabled}
        onBusy={upload.onBusy('foto')}
        notify={upload.notify}
      />
    </section>
  )
}

export function OfficeContactCard({ form, on, patch }) {
  return (
    <section className="na-card">
      <h2>Contacto</h2>
      <p className="na-hint">Lo que no cargues no se muestra.</p>
      {OFFICE_CONTACT.map(([key, flag, label, hint, max]) => (
        <div key={key}>
          <Field label={label} id={`go-${key}`} maxLength={max} value={form[key]} placeholder={hint} onChange={on(key)} />
          {form[key].trim() ? <ShowCheck checked={form[flag]} onChange={(value) => patch({ [flag]: value })} /> : null}
        </div>
      ))}
    </section>
  )
}

/** Cómo se presenta una lista en el sitio y si se muestra. */
export function SectionCard({ section, patch, titleHint, intro = true }) {
  return (
    <section className="na-card">
      <h2>Cómo se presenta en el sitio</h2>
      <Field label="Título" maxLength={180} value={section.title} placeholder={titleHint} onChange={(event) => patch({ title: event.target.value })} />
      {intro ? <Field label="Presentación (opcional)" rows={2} maxLength={600} value={section.subtitle} onChange={(event) => patch({ subtitle: event.target.value })} /> : null}
      <ShowCheck checked={section.enabled} onChange={(enabled) => patch({ enabled })}>
        Mostrar esta parte en el sitio
      </ShowCheck>
    </section>
  )
}

/** Un PDF: se sube o se pega su enlace. */
export function PdfField({ id, value, onChange, upload }) {
  const input = useRef(null)
  const [uploading, setUploading] = useState(false)
  const [open, setOpen] = useState(false)
  const locked = upload.disabled || uploading
  const setBusy = (next) => {
    setUploading(next)
    upload.onBusy('pdf')(next)
  }

  async function send(file) {
    if (!file) return
    if (file.type !== 'application/pdf') return upload.notify('error', 'Tiene que ser un archivo PDF.')
    if (file.size > MAX_PDF) return upload.notify('error', 'El PDF pesa más de 10 MB.')
    setBusy(true)
    try {
      onChange(await uploadMediaPdf(file, 'legislador-projects'))
    } catch (error) {
      upload.notify('error', `No se pudo subir: ${error.message}`)
    }
    setBusy(false)
    return undefined
  }

  return (
    <>
      <div className="go-pdf">
        <button type="button" className="na-btn" disabled={locked} onClick={() => input.current.click()}>
          <Upload size={17} aria-hidden /> {uploading ? 'Subiendo…' : value ? 'Cambiar PDF' : 'Subir PDF'}
        </button>
        {value ? (
          <>
            <button type="button" className="na-btn" onClick={() => setOpen(true)}>
              <FileText size={17} aria-hidden /> Ver PDF
            </button>
            <button type="button" className="na-btn" disabled={locked} onClick={() => onChange('')}>
              <Trash2 size={17} aria-hidden /> Quitar
            </button>
          </>
        ) : null}
      </div>
      <Field label="O pegá el enlace del PDF" id={id} type="url" maxLength={2048} value={value} placeholder="https://…" onChange={(event) => onChange(event.target.value)} />
      <input
        ref={input}
        type="file"
        accept="application/pdf"
        hidden
        onChange={(event) => {
          send(event.target.files[0])
          event.target.value = ''
        }}
      />
      {open ? <DocumentPreviewDialog file={{ url: value, label: 'Proyectos' }} onClose={() => setOpen(false)} /> : null}
    </>
  )
}
