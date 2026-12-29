import { useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { Trash2 } from 'lucide-react'
import { CivicAdminPage } from '../../components/admin/civic/CivicAdminPage.jsx'
import { ConfirmDialog } from '../../components/ui/ConfirmDialog.jsx'
import { useLoaded } from '../../hooks/useLoaded.js'
import { pollsAdmin } from '../../services/civicService.js'
import { shortDay, withArticle } from '../../utils/civicText.js'
import { ROUTES } from '../../utils/constants.js'
import { pollState, totalVotes, votesLabel } from '../../utils/pollEditorState.js'

const day = (value) => withArticle(shortDay(value))

const load = async () => ({ polls: await pollsAdmin.list() })

export function AdminCivicPolls() {
  const { state } = useLocation()
  const { data, loading, error, reload, setData } = useLoaded(load)
  const [toast, setToast] = useState(() => (state?.flash ? { variant: 'success', message: state.flash } : null))
  const [target, setTarget] = useState(null)
  const [deleting, setDeleting] = useState(false)
  const polls = data?.polls || []

  async function confirmDelete() {
    setDeleting(true)
    try {
      await pollsAdmin.remove(target.id)
      setData((prev) => ({ polls: prev.polls.filter((poll) => poll.id !== target.id) }))
      setToast({ variant: 'success', message: 'Encuesta eliminada.' })
      setTarget(null)
    } catch (e) {
      setToast({ variant: 'error', message: e.message })
    }
    setDeleting(false)
  }

  const createLink = (
    <Link to={ROUTES.adminCivicPollCreate} className="na-btn na-btn--ink">
      Nueva encuesta
    </Link>
  )

  return (
    <CivicAdminPage loading={loading} error={error} onRetry={reload} toast={toast} onToastEnd={setToast} action={createLink} siteHref={`${ROUTES.participa}#encuestas`}>
      <ConfirmDialog
        open={Boolean(target)}
        onClose={() => setTarget(null)}
        title="¿Eliminar esta encuesta?"
        description={`Se borra «${target?.question}» con ${target ? votesLabel(totalVotes(target)) : ''}, y no se puede deshacer. Si solo querés que no se vea, podés ocultarla.`}
        confirmLabel="Eliminar"
        loading={deleting}
        onConfirm={confirmDelete}
      />
      {polls.length ? (
        <ul className="na-card na-rows">
          {polls.map((poll) => {
            const [label, color] = pollState(poll)
            return (
              <li key={poll.id}>
                <div className="na-row na-row--poll">
                  <div className="na-grow">
                    <p className="na-row__title">
                      <Link to={ROUTES.adminCivicPollEdit(poll.id)} className="na-clamp">
                        {poll.question}
                      </Link>
                    </p>
                    <p className="na-row__meta">
                      {poll.isActive ? <span className={`na-state ${color}`}>{label}</span> : <span className="na-state na-state--draft">Oculta</span>}
                      {poll.isFeatured ? <span className="na-state na-state--featured">Destacada</span> : null}
                      <span>{votesLabel(totalVotes(poll))}</span>
                      <span>{label === 'Programada' ? `Abre ${day(poll.opensAt)}` : `${label === 'Cerrada' ? 'Cerró' : 'Cierra'} ${day(poll.closesAt)}`}</span>
                    </p>
                  </div>
                  <div className="na-row-actions">
                    <button type="button" className="na-icon" aria-label={`Eliminar: ${poll.question}`} title="Eliminar" onClick={() => setTarget(poll)}>
                      <Trash2 size={18} aria-hidden />
                    </button>
                  </div>
                </div>
              </li>
            )
          })}
        </ul>
      ) : (
        <div className="na-card na-empty">
          <h2>Todavía no hay encuestas</h2>
          <p>La que esté abierta aparece en el inicio y en la página Participá.</p>
          {createLink}
        </div>
      )}
    </CivicAdminPage>
  )
}
