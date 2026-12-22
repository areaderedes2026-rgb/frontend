import { useState } from 'react'
import { NewsAdminPage } from '../../components/admin/news/NewsAdminPage.jsx'
import { useLoaded } from '../../hooks/useLoaded.js'
import { fetchNewsSettings, updateNewsSettings } from '../../services/newsService.js'
import { WhatsappCard } from '../../components/news/WhatsappCard.jsx'
import '../../components/news/noticias.css'

export function AdminNewsSettings() {
  const { data, loading, error, setData } = useLoaded(fetchNewsSettings)
  const [draft, setDraft] = useState(null)
  const [saving, setSaving] = useState(false)
  const [toast, setToast] = useState(null)
  const saved = data?.whatsappChannelUrl || ''
  const value = draft ?? saved

  async function save(event) {
    event.preventDefault()
    setSaving(true)
    try {
      setData(await updateNewsSettings({ whatsappChannelUrl: value.trim() }))
      setDraft(null)
      setToast({
        variant: 'success',
        message: value.trim() ? 'Listo: el canal ya se muestra en Noticias.' : 'El canal dejó de mostrarse en Noticias.',
      })
    } catch (e) {
      setToast({ variant: 'error', message: e.message })
    }
    setSaving(false)
  }

  return (
    <NewsAdminPage loading={loading} error={error} toast={toast} onToastEnd={setToast}>
      <div className="na-cols">
        <form className="na-card" onSubmit={save}>
          <h2>Canal de WhatsApp</h2>
          <label className="na-label">
            Enlace del canal
            <input
              type="url"
              className="na-input"
              value={value}
              placeholder="https://whatsapp.com/channel/…"
              onChange={(event) => setDraft(event.target.value)}
            />
          </label>
          <p className="na-hint">Sin enlace, la tarjeta no aparece en el sitio.</p>
          <button type="submit" className="na-btn na-btn--ink" disabled={saving || value.trim() === saved}>
            {saving ? 'Guardando…' : 'Guardar'}
          </button>
        </form>
        {saved ? (
          <div className="nt" aria-label="Así se ve en el sitio">
            <WhatsappCard url={saved} />
          </div>
        ) : null}
      </div>
    </NewsAdminPage>
  )
}
