import { CardsSkeleton } from '../news/NewsSkeletons.jsx'
import './events.css'

export function MainEventSkeleton() {
  return (
    <div className="nt-c nt-card ev-main" aria-hidden="true">
      <div className="ev-main__im nt-sk" />
      <div className="ev-main__b">
        <i className="nt-sk nt-sk--line" style={{ width: 150, height: 26 }} />
        <i className="nt-sk nt-sk--h1" />
        <i className="nt-sk nt-sk--line" style={{ width: '70%', height: 20 }} />
        <i className="nt-sk nt-sk--line" style={{ width: '55%', height: 20, marginTop: 16 }} />
      </div>
    </div>
  )
}

export function EventCardsSkeleton({ count = 3 }) {
  return (
    <div className="nt-grid ev-grid" aria-hidden="true">
      <CardsSkeleton count={count} />
    </div>
  )
}

/** Mientras se descarga la página. */
export function EventsPageSkeleton() {
  return (
    <div className="nt" role="status" aria-label="Cargando eventos">
      <div className="nt-w ev-page">
        <div className="nt-head">
          <div>
            <i className="nt-sk nt-sk--line" style={{ width: 120 }} />
            <i className="nt-sk nt-sk--h1" />
          </div>
          <i className="nt-sk nt-sk--srch" />
        </div>
        <MainEventSkeleton />
      </div>
    </div>
  )
}

export function EventDetailSkeleton() {
  return (
    <div className="nt" role="status" aria-label="Cargando el evento">
      <div className="nt-w ev-page">
        <div className="nt-ah" aria-hidden="true">
          <i className="nt-sk nt-sk--line" style={{ width: 180, marginBottom: 22 }} />
          <i className="nt-sk nt-sk--line" style={{ width: 90, height: 26 }} />
          <i className="nt-sk nt-sk--h1" />
        </div>
        <div className="ev-detail" aria-hidden="true">
          <div className="ev-flyer nt-sk" />
          <div className="nt-c ev-info nt-sk" style={{ height: 340 }} />
        </div>
      </div>
    </div>
  )
}
