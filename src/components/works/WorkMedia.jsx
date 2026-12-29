import { NewsCoverMedia } from '../news/NewsCoverMedia.jsx'
import { WorkTypeIcon } from './WorkTypeIcon.jsx'

/** La foto de la obra o, si no tiene, un fondo con el dibujo de su tipo. */
export function WorkMedia({ work, sizes, loading }) {
  if (work.imageUrl) return <NewsCoverMedia imageUrl={work.imageUrl} className="nt-fill" imgClassName="nt-zoom" sizes={sizes} loading={loading} />
  return (
    <div className="nt-fill ob-nophoto" data-status={work.status} aria-hidden="true">
      <WorkTypeIcon type={work.workType} className="ob-nophoto__ico" />
    </div>
  )
}
