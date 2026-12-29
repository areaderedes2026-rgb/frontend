import { useState } from 'react'
import { CivicAdminPage } from '../../components/admin/civic/CivicAdminPage.jsx'
import { SortableList } from '../../components/admin/news/SortableList.jsx'
import { CategoryIcon } from '../../components/civic/CategoryIcon.jsx'
import { Modal } from '../../components/ui/Modal.jsx'
import { REPORT_ICONS } from '../../data/civicCatalog.js'
import { useLoaded } from '../../hooks/useLoaded.js'
import { categoriesAdmin } from '../../services/civicService.js'

const HOME_TYPES = 4
const load = async () => ({ types: await categoriesAdmin.list() })
const count = (n) => `${n} ${n === 1 ? 'reporte' : 'reportes'}`

export function AdminCivicTypes() {
  const { data, loading, error, reload, setData } = useLoaded(load)
  const [toast, setToast] = useState(null)
  const [editing, setEditing] = useState(null)
  const types = data?.types || []
  const onHome = types.filter((type) => type.isActive).slice(0, HOME_TYPES)

  async function saveOrder(next) {
    try {
      setData({ types: await categoriesAdmin.sort(next.map((type) => type.slug)) })
      setToast({ variant: 'success', message: 'Orden guardado.' })
    } catch (e) {
      setToast({ variant: 'error', message: e.message })
      reload()
    }
  }

  return (
    <CivicAdminPage
      loading={loading}
      error={error}
      onRetry={reload}
      toast={toast}
      onToastEnd={setToast}
      action={
        <button type="button" className="na-btn na-btn--ink" onClick={() => setEditing({})}>
          Nuevo tipo
        </button>
      }
    >
      {editing ? (
        <TypeForm
          type={editing}
          onClose={() => setEditing(null)}
          onDone={(message) => {
            setEditing(null)
            setToast({ variant: 'success', message })
            reload()
          }}
        />
      ) : null}
      <section className="na-card">
        <p className="na-hint">Es lo que el vecino puede reportar, en este orden. Los cuatro primeros salen en el inicio.</p>
        <SortableList
          items={types}
          getKey={(type) => type.slug}
          getName={(type) => type.name}
          onChange={(next) => setData({ types: next })}
          onCommit={saveOrder}
        >
          {(type) => (
            <>
              <span className="na-ico">
                <CategoryIcon name={type.icon} />
              </span>
              <button type="button" className="na-name" onClick={() => setEditing(type)}>
                {type.name} <small>{[type.areaName, type.reports ? count(type.reports) : ''].filter(Boolean).join(' · ')}</small>
              </button>
              {type.isActive ? null : <span className="na-state">Oculto</span>}
              {onHome.includes(type) ? <span className="na-state na-state--ok">En el inicio</span> : null}
            </>
          )}
        </SortableList>
      </section>
    </CivicAdminPage>
  )
}

function TypeForm({ type, onClose, onDone }) {
  const [form, setForm] = useState({ name: type.name || '', icon: type.icon || 'dot', areaName: type.areaName || '', isActive: type.isActive !== false })
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const patch = (next) => setForm((prev) => ({ ...prev, ...next }))

  async function run(task, message) {
    setBusy(true)
    setError('')
    try {
      await task()
      onDone(message)
    } catch (e) {
      setError(e.message)
      setBusy(false)
    }
  }

  return (
    <Modal open onClose={onClose} loading={busy} title={type.slug ? `Editar «${type.name}»` : 'Nuevo tipo de reporte'}>
      <form
        className="na na-stack"
        onSubmit={(event) => {
          event.preventDefault()
          const body = { ...form, name: form.name.trim(), areaName: form.areaName.trim() }
          if (type.slug) run(() => categoriesAdmin.update(type.slug, body), 'Cambios guardados.')
          else run(() => categoriesAdmin.create(body), 'Tipo agregado. Ya se puede elegir en el sitio.')
        }}
      >
        <label className="na-label">
          Nombre
          <input className="na-input" required autoFocus maxLength={80} value={form.name} placeholder="Baches" onChange={(event) => patch({ name: event.target.value })} />
        </label>
        <div className="na-label">
          Ícono
          <div className="na-icons" role="group" aria-label="Ícono">
            {REPORT_ICONS.map((icon) => (
              <button key={icon.value} type="button" aria-pressed={form.icon === icon.value} aria-label={icon.label} title={icon.label} onClick={() => patch({ icon: icon.value })}>
                <CategoryIcon name={icon.value} />
              </button>
            ))}
          </div>
        </div>
        <label className="na-label">
          Área que lo atiende
          <input className="na-input" maxLength={160} value={form.areaName} placeholder="Obras y Servicios Públicos" onChange={(event) => patch({ areaName: event.target.value })} />
          <span className="na-hint">Los reportes nuevos de este tipo ya llegan asignados a esa área.</span>
        </label>
        <label className="na-check">
          <input type="checkbox" checked={form.isActive} onChange={(event) => patch({ isActive: event.target.checked })} />
          <span>
            <b>Se puede elegir en el sitio</b>
            <small>Si lo ocultás, los reportes que ya llegaron se conservan.</small>
          </span>
        </label>
        {error ? (
          <p className="na-error" role="alert">
            {error}
          </p>
        ) : null}
        <div className="na-toolbar">
          {!type.slug ? (
            <span />
          ) : type.reports ? (
            <p className="na-hint">Tiene {count(type.reports)}: se puede ocultar, no eliminar.</p>
          ) : (
            <button type="button" className="na-btn na-btn--danger" disabled={busy} onClick={() => run(() => categoriesAdmin.remove(type.slug), 'Tipo eliminado.')}>
              Eliminar
            </button>
          )}
          <button type="submit" className="na-btn na-btn--ink" disabled={busy}>
            {busy ? 'Guardando…' : 'Guardar'}
          </button>
        </div>
      </form>
    </Modal>
  )
}
