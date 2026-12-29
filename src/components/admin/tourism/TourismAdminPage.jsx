import { ROUTES } from '../../../utils/constants.js'
import { TOURISM_LISTS } from '../../../utils/tourismEditorState.js'
import { SectionAdminPage } from '../SectionAdminPage.jsx'
import './tourismAdmin.css'

const TABS = [...Object.entries(TOURISM_LISTS).map(([kind, { tab }]) => [ROUTES.adminTourismList(kind), tab]), [ROUTES.adminTourismGuide, 'Guía']]

export function TourismAdminPage(props) {
  return <SectionAdminPage title="Turismo" tabs={TABS} siteHref={ROUTES.turismo} {...props} />
}
