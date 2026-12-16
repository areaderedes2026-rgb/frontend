import { PdfUploadField } from './PdfUploadField.jsx'
import { inputClass, labelClass } from '../ui/formStyles.js'

const MAX_ATTACHMENTS = 3

const FIELD_BTN_BASE =
  'inline-flex min-h-10 items-center justify-center gap-2 rounded-xl px-4 py-2 text-sm font-semibold transition shadow-sm disabled:cursor-not-allowed disabled:opacity-60'
const FIELD_BTN_NEUTRAL = `${FIELD_BTN_BASE} border border-slate-200 bg-white text-slate-700 hover:border-slate-300 hover:bg-slate-50`
const FIELD_BTN_DANGER = `${FIELD_BTN_BASE} border border-rose-200 bg-white text-rose-700 hover:bg-rose-50`

function makeKey() {
  return `att-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`
}

export function normalizeNewsAttachments(input) {
  const list = Array.isArray(input) ? input : []
  return list
    .map((item, index) => ({
      key: String(item?.key || item?.id || `loaded-${index}`),
      label: String(item?.label || '').trim(),
      url: String(item?.url || '').trim(),
    }))
    .filter((item) => item.url)
    .slice(0, MAX_ATTACHMENTS)
}

export function serializeNewsAttachments(input) {
  return normalizeNewsAttachments(input).map((item) => ({
    label: item.label || 'Documento',
    url: item.url,
  }))
}

export function NewsAttachmentsFields({
  attachments = [],
  onChange,
  disabled = false,
  onNotify,
  onBusyChange,
}) {
  const items = Array.isArray(attachments) ? attachments : []
  const canAdd = items.length < MAX_ATTACHMENTS && !disabled

  function patch(index, partial) {
    onChange(items.map((item, i) => (i === index ? { ...item, ...partial } : item)))
  }

  function removeAt(index) {
    onChange(items.filter((_, i) => i !== index))
  }

  function addItem() {
    if (!canAdd) return
    onChange([...items, { key: makeKey(), label: '', url: '' }])
  }

  return (
    <div className="space-y-4">
      {items.length === 0 ? (
        <p className="rounded-xl border border-dashed border-slate-200 bg-slate-50/70 px-4 py-3 text-sm text-slate-600">
          Ningún documento todavía. Podés subir un PDF (hasta 10 MB) o pegar un enlace de Google
          Drive.
        </p>
      ) : (
        items.map((item, index) => (
          <div
            key={item.key || `attachment-${index}`}
            className="rounded-2xl border border-slate-200 bg-slate-50/40 p-4"
          >
            <div className="mb-3 flex items-center justify-between gap-3">
              <p className="text-xs font-bold uppercase tracking-wide text-slate-500">
                Documento {index + 1}
              </p>
              <button
                type="button"
                className={FIELD_BTN_DANGER}
                disabled={disabled}
                onClick={() => removeAt(index)}
              >
                Quitar
              </button>
            </div>
            <label className={labelClass}>
              Nombre visible
              <input
                className={inputClass}
                value={item.label || ''}
                disabled={disabled}
                onChange={(e) => patch(index, { label: e.target.value })}
                placeholder="Ej. Folleto virtual 2026"
              />
            </label>
            <div className="mt-4">
              <PdfUploadField
                label="Archivo o enlace"
                helpText="Subí un PDF o pegá una URL de Drive / PDF. Se abre en una pestaña nueva."
                emptyText="Subí el folleto en PDF o pegá el enlace de Drive."
                urlPlaceholder="https://drive.google.com/..."
                folder="news-attachments"
                value={item.url || ''}
                disabled={disabled}
                onNotify={onNotify}
                onBusyChange={onBusyChange}
                onChange={(url) => patch(index, { url })}
              />
            </div>
          </div>
        ))
      )}

      <button type="button" className={FIELD_BTN_NEUTRAL} disabled={!canAdd} onClick={addItem}>
        {items.length >= MAX_ATTACHMENTS
          ? 'Máximo 3 documentos'
          : items.length === 0
            ? 'Agregar documento'
            : 'Agregar otro documento'}
      </button>
    </div>
  )
}
