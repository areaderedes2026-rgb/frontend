import { useEffect, useId, useMemo, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { useFocusTrap } from '../../hooks/useFocusTrap.js'
import { useNeighborhood } from '../../context/NeighborhoodContext.jsx'
import { submitCivicReport } from '../../services/civicService.js'
import { CategoryPicker } from './CategoryPicker.jsx'
import { LocationPicker } from './LocationPicker.jsx'
import { PhotoUploader } from './PhotoUploader.jsx'

const STEPS = ['Qué', 'Dónde', 'Detalle']
const CENTER = { lat: -26.2312, lng: -65.2818 }

export function ReportWizard({
  open,
  onClose,
  categories = [],
  initialCategory = '',
  onTrack,
}) {
  const titleId = useId()
  const panelRef = useRef(null)
  useFocusTrap(open, panelRef)
  const { neighborhoods, selected } = useNeighborhood()
  const [step, setStep] = useState(0)
  const [dir, setDir] = useState(1)
  const [form, setForm] = useState({
    categorySlug: initialCategory,
    lat: CENTER.lat,
    lng: CENTER.lng,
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
  const [errors, setErrors] = useState({})
  const [busy, setBusy] = useState(false)
  const [progress, setProgress] = useState('')
  const [done, setDone] = useState(null)
  const [offlineNote, setOfflineNote] = useState('')

  useEffect(() => {
    if (!open) return
    setStep(0)
    setDone(null)
    setErrors({})
    setForm((f) => ({ ...f, categorySlug: initialCategory || f.categorySlug }))
  }, [open, initialCategory])

  useEffect(() => {
    if (!open) return
    const prev = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    function onKey(e) {
      if (e.key === 'Escape') onClose?.()
    }
    document.addEventListener('keydown', onKey)
    return () => {
      document.body.style.overflow = prev
      document.removeEventListener('keydown', onKey)
    }
  }, [open, onClose])

  const cat = useMemo(
    () => categories.find((c) => c.slug === form.categorySlug),
    [categories, form.categorySlug],
  )

  function patch(next) {
    setForm((f) => ({ ...f, ...next }))
  }

  // Hasta que se marque un punto, el mapa arranca en el barrio elegido en «Tu barrio».
  const place =
    selected && !form.placed ? { lat: selected.lat, lng: selected.lng, neighborhoodId: selected.id } : null

  function validateStep(i) {
    const next = {}
    if (i === 0 && !form.categorySlug) next.categorySlug = 'Elegí una categoría.'
    if (i === 1) {
      if (!form.lat || !form.lng) next.location = 'Marcá el lugar en el mapa.'
    }
    if (i === 2 && !form.consent) next.consent = 'Tenés que aceptar el uso de los datos.'
    setErrors(next)
    if (Object.keys(next).length) {
      window.setTimeout(() => {
        panelRef.current?.querySelector('[aria-invalid="true"], [aria-describedby]')?.focus?.()
      }, 0)
      return false
    }
    return true
  }

  function go(next) {
    if (next > step && !validateStep(step)) return
    setDir(next > step ? 1 : -1)
    setStep(next)
  }

  async function submit() {
    if (!validateStep(2)) return
    setBusy(true)
    setProgress('Enviando reporte…')
    setOfflineNote('')
    try {
      const res = await submitCivicReport({
        ...form,
        ...place,
        categoryName: cat?.name || '',
      })
      setDone(res.code)
      if (res.offline) setOfflineNote('Sin conexión: guardamos el reporte en este dispositivo. Enviarlo de nuevo cuando vuelvas a tener red.')
    } catch (e) {
      setErrors({ submit: e.message || 'No se pudo enviar. Reintentá.' })
    } finally {
      setBusy(false)
      setProgress('')
    }
  }

  if (!open) return null

  const body = (
    <div className="fixed inset-0 z-[130] flex items-end justify-center min-[768px]:items-center min-[768px]:p-6">
      <button type="button" className="absolute inset-0 bg-black/45 civic-sheet-fade" aria-label="Cerrar" onClick={onClose} />
      <div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        className="civic-sheet relative flex max-h-[100dvh] w-full flex-col rounded-t-[28px] bg-white pb-[max(1rem,env(safe-area-inset-bottom))] min-[768px]:max-h-[min(92dvh,760px)] min-[768px]:max-w-[560px] min-[768px]:rounded-[28px]"
      >
        <div className="flex items-center justify-between gap-3 px-5 pt-4">
          <p className="text-[12px] font-bold uppercase tracking-[0.14em] text-city-muted" aria-live="polite">
            Paso {step + 1} de 3 · {STEPS[step]}
          </p>
          <button type="button" onClick={onClose} className="flex h-11 w-11 items-center justify-center rounded-full text-xl" aria-label="Cerrar">
            ×
          </button>
        </div>
        <div className="px-5 pt-2">
          <div className="flex gap-1" aria-hidden>
            {STEPS.map((_, i) => (
              <span key={i} className={`h-1 flex-1 rounded-full ${i <= step ? 'bg-city-blue' : 'bg-slate-200'}`} />
            ))}
          </div>
        </div>

        <div className="min-h-0 flex-1 overflow-y-auto px-5 py-4">
          <h2 id={titleId} className="font-display text-[26px] font-bold text-city-ink">
            {done ? 'Reporte enviado' : 'Hacer un reporte'}
          </h2>

          {done ? (
            <div className="mt-6 text-center">
              <svg viewBox="0 0 72 72" className="civic-check mx-auto h-16 w-16 text-[#2F9B6A]" fill="none" aria-hidden>
                <circle cx="36" cy="36" r="32" stroke="currentColor" strokeWidth="4" />
                <path d="M22 37l9 9 19-20" stroke="currentColor" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
              <p className="mt-4 text-sm text-city-muted">Tu número de reporte</p>
              <p className="mt-1 font-display text-[28px] font-bold text-city-ink">{done}</p>
              <div className="mt-4 flex flex-col gap-2 min-[480px]:flex-row min-[480px]:justify-center">
                <button
                  type="button"
                  className="min-h-11 rounded-full border border-city-border px-5 text-sm font-semibold"
                  onClick={() => navigator.clipboard?.writeText(done)}
                >
                  Copiar
                </button>
                <button
                  type="button"
                  className="min-h-11 rounded-full bg-city-ink px-5 text-sm font-semibold text-white"
                  onClick={() => onTrack?.(done)}
                >
                  Seguir mi reporte
                </button>
              </div>
              {offlineNote ? <p className="mt-3 text-sm text-amber-800">{offlineNote}</p> : null}
            </div>
          ) : (
            <div key={step} className="civic-step" style={{ '--civic-dir': dir }}>
              {step === 0 ? (
                <div className="mt-4">
                  <CategoryPicker categories={categories} value={form.categorySlug} onChange={(slug) => patch({ categorySlug: slug })} />
                  {errors.categorySlug ? <p className="mt-2 text-sm text-red-700">{errors.categorySlug}</p> : null}
                </div>
              ) : null}
              {step === 1 ? (
                <div className="mt-4">
                  <LocationPicker
                    lat={form.lat}
                    lng={form.lng}
                    address={form.address}
                    neighborhoodId={form.neighborhoodId}
                    {...place}
                    neighborhoods={neighborhoods}
                    errors={errors}
                    onChange={(next) =>
                      patch('neighborhoodId' in next ? { ...place, ...next, placed: true } : next)
                    }
                  />
                </div>
              ) : null}
              {step === 2 ? (
                <div className="mt-4 space-y-4">
                  <PhotoUploader value={form.photos} onChange={(photos) => patch({ photos })} />
                  <label className="block">
                    <span className="text-sm font-semibold text-city-ink">Descripción (opcional)</span>
                    <textarea
                      value={form.description}
                      onChange={(e) => patch({ description: e.target.value })}
                      rows={3}
                      className="mt-1 w-full rounded-2xl border border-city-border px-3 py-2 text-base"
                      maxLength={800}
                    />
                  </label>
                  <div className="grid gap-3 min-[520px]:grid-cols-2">
                    <label>
                      <span className="text-sm font-semibold text-city-ink">Nombre (opcional)</span>
                      <input value={form.contactName} onChange={(e) => patch({ contactName: e.target.value })} className="mt-1 min-h-11 w-full rounded-2xl border border-city-border px-3 text-base" />
                    </label>
                    <label>
                      <span className="text-sm font-semibold text-city-ink">WhatsApp o email</span>
                      <input value={form.contactPhone || form.contactEmail} onChange={(e) => {
                        const v = e.target.value
                        if (v.includes('@')) patch({ contactEmail: v, contactPhone: '' })
                        else patch({ contactPhone: v, contactEmail: form.contactEmail.includes('@') ? '' : form.contactEmail })
                      }} className="mt-1 min-h-11 w-full rounded-2xl border border-city-border px-3 text-base" />
                    </label>
                  </div>
                  <label className="flex items-start gap-2 text-sm text-city-ink">
                    <input type="checkbox" className="mt-1 h-5 w-5" checked={form.consent} onChange={(e) => patch({ consent: e.target.checked })} aria-invalid={Boolean(errors.consent) || undefined} aria-describedby="err-consent" />
                    Acepto el uso de estos datos para gestionar el reporte, según la{' '}
                    <a className="underline" href="/atencion-ciudadano">política de privacidad</a>.
                  </label>
                  {errors.consent ? <p id="err-consent" className="text-sm text-red-700">{errors.consent}</p> : null}
                  <p className="rounded-2xl bg-amber-50 px-3 py-2 text-[13px] text-amber-950">
                    Esto no es para emergencias. Para urgencias llamá al 107 / 911 / 103.
                  </p>
                  <input tabIndex={-1} autoComplete="off" className="absolute left-[-9999px] h-0 w-0 opacity-0" name="companyWebsite" value={form.companyWebsite} onChange={(e) => patch({ companyWebsite: e.target.value })} aria-hidden />
                  {errors.submit ? <p className="text-sm text-red-700">{errors.submit}</p> : null}
                  {progress ? <p className="text-sm text-city-muted">{progress}</p> : null}
                </div>
              ) : null}
            </div>
          )}
        </div>

        {!done ? (
          <div className="sticky bottom-0 flex gap-2 border-t border-city-border bg-white px-5 py-3">
            <button type="button" className="min-h-11 flex-1 rounded-full border border-city-border text-sm font-semibold" onClick={() => (step === 0 ? onClose() : go(step - 1))} disabled={busy}>
              {step === 0 ? 'Cerrar' : 'Atrás'}
            </button>
            {step < 2 ? (
              <button type="button" className="min-h-11 flex-1 rounded-full bg-city-ink text-sm font-semibold text-white" onClick={() => go(step + 1)}>
                Siguiente
              </button>
            ) : (
              <button type="button" className="min-h-11 flex-1 rounded-full bg-[#F5C451] text-sm font-bold text-city-ink disabled:opacity-60" onClick={() => void submit()} disabled={busy}>
                {busy ? 'Enviando…' : 'Enviar reporte'}
              </button>
            )}
          </div>
        ) : null}
      </div>
    </div>
  )

  return createPortal(body, document.body)
}
