import { useCallback, useEffect, useId, useRef, useState } from 'react'
import { useModalDialog } from '../../hooks/useModalDialog.js'
import { submitCivicReport } from '../../services/civicService.js'
import { randomToken, readDraft, saveMyReport, writeDraft } from '../../utils/civicStorage.js'
import { NewsIcon } from '../news/NewsIcon.jsx'
import { PhotoUploader } from './PhotoUploader.jsx'
import { ReportPlace } from './ReportPlace.jsx'
import { ReportTypes } from './ReportTypes.jsx'

const STEPS = ['¿Qué pasa?', '¿Dónde es?', 'Contanos más']
const LAST = STEPS.length - 1

const newForm = () => ({
  // Si se corta la conexión y se reintenta, el servidor sabe que es el mismo reporte.
  clientToken: randomToken(),
  categorySlug: '',
  lat: null,
  lng: null,
  address: '',
  neighborhoodId: '',
  photos: [],
  description: '',
  contactName: '',
  contactPhone: '',
  contactEmail: '',
  consent: false,
  companyWebsite: '',
})

const isEmail = (value) => /^\S+@\S+\.\S+$/.test(value.trim())
const isPhone = (value) => !/[^\d\s()+\-./]/.test(value) && value.replace(/\D/g, '').length >= 6

/** Lo que falta en cada paso, por campo. */
function problems(step, form) {
  if (step === 0) return form.categorySlug ? {} : { type: 'Elegí qué querés reportar.' }
  if (step === 1) return form.lat == null ? { place: 'Falta marcar el lugar en el mapa.' } : {}
  return {
    ...(form.contactPhone.trim() && !isPhone(form.contactPhone) ? { phone: 'Escribí solo el número.' } : {}),
    ...(form.contactEmail.trim() && !isEmail(form.contactEmail) ? { email: 'Revisá el correo.' } : {}),
    ...(form.consent ? {} : { consent: 'Para enviarlo necesitamos tu permiso.' }),
  }
}

function FieldError({ id, children }) {
  return children ? (
    <span id={id} className="cv-error" role="alert">
      {children}
    </span>
  ) : null
}

function Details({ form, patch, errors, sending, mailConfigured, onBusy }) {
  const id = useId()
  const addPhoto = (url) => patch((prev) => ({ photos: [...prev.photos, url] }))
  const removePhoto = (url) => patch((prev) => ({ photos: prev.photos.filter((photo) => photo !== url) }))
  const field = (key, error) => ({
    value: form[key],
    disabled: sending,
    'aria-invalid': Boolean(error) || undefined,
    'aria-describedby': error ? `${id}-${key}` : undefined,
    onChange: (event) => patch({ [key]: event.target.value }),
  })
  return (
    <div className="cv-fields">
      <PhotoUploader photos={form.photos} onAdd={addPhoto} onRemove={removePhoto} onBusy={onBusy} disabled={sending} />
      <label className="cv-label">
        ¿Qué está pasando? <small>Opcional</small>
        <textarea rows={3} maxLength={800} placeholder="Desde cuándo está así, qué riesgo hay…" {...field('description')} />
      </label>
      <label className="cv-label">
        Tu nombre <small>Opcional</small>
        <input maxLength={120} autoComplete="name" {...field('contactName')} />
      </label>
      <div className="cv-two">
        <label className="cv-label">
          WhatsApp <small>Opcional</small>
          <input type="tel" inputMode="tel" maxLength={40} autoComplete="tel" {...field('contactPhone', errors.phone)} />
          <FieldError id={`${id}-contactPhone`}>{errors.phone}</FieldError>
        </label>
        <label className="cv-label">
          Correo <small>Opcional</small>
          <input type="email" inputMode="email" maxLength={180} autoComplete="email" {...field('contactEmail', errors.email)} />
          <FieldError id={`${id}-contactEmail`}>{errors.email}</FieldError>
        </label>
      </div>
      {mailConfigured ? <p className="cv-hint">Si dejás tu correo, te avisamos cuando haya novedades.</p> : null}
      <div>
        <label className="cv-check">
          <input
            type="checkbox"
            checked={form.consent}
            disabled={sending}
            aria-invalid={Boolean(errors.consent) || undefined}
            aria-describedby={errors.consent ? `${id}-consent` : undefined}
            onChange={(event) => patch({ consent: event.target.checked })}
          />
          <span>
            Acepto que la Municipalidad use estos datos para resolver el reporte.{' '}
            <a href="/privacidad" target="_blank" rel="noreferrer">
              Privacidad
            </a>
          </span>
        </label>
        <FieldError id={`${id}-consent`}>{errors.consent}</FieldError>
      </div>
      <input className="cv-trap" tabIndex={-1} autoComplete="off" name="companyWebsite" aria-hidden="true" value={form.companyWebsite} onChange={(event) => patch({ companyWebsite: event.target.value })} />
    </div>
  )
}

function Sent({ code, onTrack }) {
  const [copied, setCopied] = useState('')
  const title = useRef(null)
  useEffect(() => title.current.focus(), [])

  async function copy() {
    try {
      await navigator.clipboard.writeText(code)
      setCopied('Copiado')
    } catch {
      setCopied('Anotalo o sacale una captura')
    }
  }

  return (
    <div className="cv-sent">
      <svg viewBox="0 0 72 72" fill="none" stroke="currentColor" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <circle cx="36" cy="36" r="32" />
        <path d="M22 37l9 9 19-20" />
      </svg>
      <h3 ref={title} tabIndex={-1}>
        ¡Gracias! Recibimos tu reporte
      </h3>
      <p>Con este número podés ver cómo sigue:</p>
      <p className="cv-sent__code">{code}</p>
      <div className="cv-sent__b">
        <button type="button" className="nt-btn cv-btn--line" onClick={copy}>
          <span role="status">{copied || 'Copiar número'}</span>
        </button>
        <button type="button" className="nt-btn nt-btn--ink" onClick={() => onTrack(code)}>
          Seguir mi reporte
        </button>
      </div>
    </div>
  )
}

/** Ventana en computadora, hoja en celular. Cerrarla no borra lo cargado. */
export function ReportWizard({ civic, category, onClose, onTrack }) {
  const dialog = useRef(null)
  const body = useRef(null)
  const titleId = useId()
  const [form, setForm] = useState(() => {
    const draft = { ...newForm(), ...readDraft() }
    return category ? { ...draft, categorySlug: category } : draft
  })
  const [step, setStep] = useState(category ? 1 : 0)
  const [errors, setErrors] = useState({})
  const [uploading, setUploading] = useState(false)
  const [sending, setSending] = useState(false)
  const [code, setCode] = useState('')
  useModalDialog(dialog, true)

  const types = civic.data?.categories || []
  const type = types.find((item) => item.slug === form.categorySlug)
  // Un enlace viejo o un tipo que se dejó de usar.
  if (civic.data && form.categorySlug && !type) {
    setForm({ ...form, categorySlug: '' })
    setStep(0)
  }

  useEffect(() => {
    if (!code) writeDraft(form)
  }, [code, form])

  const patch = useCallback((change) => {
    setForm((prev) => ({ ...prev, ...(typeof change === 'function' ? change(prev) : change) }))
    setErrors({})
  }, [])

  function go(next) {
    setErrors({})
    setStep(next)
    body.current.scrollTop = 0
    dialog.current.querySelector('h2').focus()
  }

  function check() {
    const found = problems(step, form)
    setErrors(found)
    if (!Object.keys(found).length) return true
    requestAnimationFrame(() => {
      const target = body.current?.querySelector('[aria-invalid="true"], .cv-error')
      target?.scrollIntoView({ block: 'center' })
      target?.focus?.({ preventScroll: true })
    })
    return false
  }

  async function submit(event) {
    event.preventDefault()
    if (sending || uploading || !check()) return
    if (step < LAST) {
      go(step + 1)
      return
    }
    setSending(true)
    try {
      const sent = await submitCivicReport(form)
      saveMyReport({ code: sent, categoryName: type?.name || '' })
      writeDraft(null)
      setCode(sent)
    } catch (e) {
      setErrors({ send: `${e.message}${e.status && e.status < 500 ? '' : ' Lo que cargaste sigue acá.'}` })
    }
    setSending(false)
  }

  const close = () => {
    if (!sending) onClose()
  }

  return (
    <dialog
      ref={dialog}
      className="nt nt-dlg cv-dlg"
      aria-labelledby={titleId}
      onCancel={(event) => {
        event.preventDefault()
        close()
      }}
      onClick={(event) => {
        if (event.target === dialog.current) close()
      }}
    >
      <form className="nt-dlg__in" onSubmit={submit} noValidate>
        <div className="nt-dlg__head">
          <div>
            {code ? null : (
              <p className="cv-kicker">
                Paso {step + 1} de {STEPS.length}
                {step && type ? ` · ${type.name}` : ''}
              </p>
            )}
            <h2 id={titleId} tabIndex={-1}>
              {code ? 'Reporte enviado' : STEPS[step]}
            </h2>
          </div>
          <button type="button" className="nt-dlg__close" aria-label="Cerrar" disabled={sending} onClick={close}>
            <NewsIcon name="close" size={18} />
          </button>
        </div>
        {code ? null : (
          <div className="cv-progress" aria-hidden="true">
            {STEPS.map((name, i) => (
              <i key={name} data-on={i <= step || undefined} />
            ))}
          </div>
        )}
        <div ref={body} className="nt-dlg__body">
          {code ? <Sent code={code} onTrack={onTrack} /> : null}
          {!code && step === 0 ? (
            <>
              <ReportTypes
                civic={civic}
                value={form.categorySlug}
                onChoose={(slug) => {
                  patch({ categorySlug: slug })
                  go(1)
                }}
              />
              <FieldError>{errors.type}</FieldError>
              <p className="cv-sos">
                Si es una emergencia no esperes: <a href="tel:107">107</a> ambulancia, <a href="tel:911">911</a> policía, <a href="tel:103">103</a> Defensa Civil.
              </p>
            </>
          ) : null}
          {!code && step === 1 ? <ReportPlace form={form} patch={patch} error={errors.place} /> : null}
          {!code && step === LAST ? (
            <Details form={form} patch={patch} errors={errors} sending={sending} mailConfigured={civic.data?.mailConfigured} onBusy={setUploading} />
          ) : null}
        </div>
        {code ? null : (
          <div className="cv-foot">
            <FieldError>{errors.send}</FieldError>
            <div>
              <button type="button" className="nt-btn cv-btn--line" disabled={sending} onClick={() => (step ? go(step - 1) : close())}>
                {step ? 'Atrás' : 'Cerrar'}
              </button>
              <button type="submit" className="nt-btn nt-btn--ink" disabled={sending || uploading}>
                {step < LAST ? 'Siguiente' : sending ? 'Enviando…' : uploading ? 'Subiendo la foto…' : errors.send ? 'Volver a enviar' : 'Enviar reporte'}
              </button>
            </div>
          </div>
        )}
      </form>
    </dialog>
  )
}
