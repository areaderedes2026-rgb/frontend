import { ROUTES } from '../../../utils/constants.js'
import { SectionAdminPage } from '../SectionAdminPage.jsx'
import './civicAdmin.css'

const TABS = [
  [ROUTES.adminCivic, 'Reportes'],
  [ROUTES.adminCivicPolls, 'Encuestas'],
  [ROUTES.adminCivicTypes, 'Tipos de reporte'],
]

export function CivicAdminPage(props) {
  return <SectionAdminPage title="Participación" tabs={TABS} siteHref={ROUTES.participa} {...props} />
}
