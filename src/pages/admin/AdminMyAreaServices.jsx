import { Link } from 'react-router-dom'
import { PhotoThumb } from '../../components/admin/areas/Collection.jsx'
import { SectionAdminPage } from '../../components/admin/SectionAdminPage.jsx'
import { AreaIcon } from '../../components/areas/AreaIcon.jsx'
import { guessAreaIcon, toneOf } from '../../data/areaCatalog.js'
import { useLoaded } from '../../hooks/useLoaded.js'
import { fetchMyAreaServicePermissions } from '../../services/areaProfilesService.js'
import { ROUTES } from '../../utils/constants.js'
import '../../components/admin/tourism/tourismAdmin.css'
import '../../components/areas/areas.css'
import '../../components/admin/areas/areaAdmin.css'

const loadMine = () => fetchMyAreaServicePermissions().then((items) => ({ items }))
const noToast = () => {}

export function AdminMyAreaServices() {
  const { data, loading, error, reload } = useLoaded(loadMine)
  const items = data?.items || []
  return (
    <SectionAdminPage title="Mis servicios" loading={loading} error={error} onRetry={reload} onToastEnd={noToast}>
      {items.length ? (
        <ul className="na-card na-rows">
          {items.map(({ area, service }) => {
            const icon = guessAreaIcon(area.title)
            return (
              <li key={`${area.slug}/${service.id}`}>
                <div className="na-row na-row--tour">
                  <PhotoThumb url={service.imageUrl}>
                    <span className="na-thumb ar-tile" data-tone={toneOf(icon)}>
                      <AreaIcon name={icon} size={26} />
                    </span>
                  </PhotoThumb>
                  <div className="na-grow">
                    <p className="na-row__title">
                      <Link to={ROUTES.adminAreaServiceEditor(area.slug, service.id)} className="na-clamp">
                        {service.title || 'Servicio sin nombre'}
                      </Link>
                    </p>
                    <p className="na-row__meta">
                      <span className="na-clamp">{area.title}</span>
                    </p>
                  </div>
                </div>
              </li>
            )
          })}
        </ul>
      ) : (
        <div className="na-card na-empty">
          <h2>Todavía no tenés servicios asignados</h2>
          <p>Pedile a un administrador que te dé permiso sobre el servicio que vas a cargar.</p>
        </div>
      )}
    </SectionAdminPage>
  )
}
