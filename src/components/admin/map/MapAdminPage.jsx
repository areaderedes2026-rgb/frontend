import { ROUTES } from '../../../utils/constants.js'
import { SectionAdminPage } from '../SectionAdminPage.jsx'
import './mapAdmin.css'

const TABS = [
  [ROUTES.adminMap, 'Lugares'],
  [ROUTES.adminMapLayers, 'Capas'],
]

export function MapAdminPage(props) {
  return <SectionAdminPage title="Mapa" tabs={TABS} siteHref={ROUTES.map} {...props} />
}
