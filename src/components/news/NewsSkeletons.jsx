import './noticias.css'

export function StoriesSkeleton() {
  return (
    <div className="nt-stories nt-stories--sk" aria-hidden="true">
      {[1, 2, 3, 4, 5, 6, 7, 8].map((i) => (
        <span key={i}>
          <i className="nt-sk nt-sk--round" />
          <i className="nt-sk nt-sk--line" />
        </span>
      ))}
    </div>
  )
}

export function FeaturedSkeleton() {
  return (
    <div aria-hidden="true">
      <div className="nt-sec">
        <i className="nt-sk nt-sk--h2" />
      </div>
      <div className="nt-top">
        <div className="nt-ov nt-ov--big nt-sk" />
        <div className="nt-sidecol">
          <div className="nt-ov nt-ov--sm nt-sk" />
          <div className="nt-ov nt-ov--sm nt-sk" />
        </div>
      </div>
    </div>
  )
}

export function CardsSkeleton({ count = 6 }) {
  return Array.from({ length: count }, (_, i) => (
    <div key={i} className="nt-c nt-card" aria-hidden="true">
      <div className="nt-card__link">
        <div className="nt-card__im nt-sk" />
        <div className="nt-card__b nt-card__b--sk">
          <i className="nt-sk nt-sk--line" style={{ width: '40%' }} />
          <i className="nt-sk nt-sk--line" style={{ width: '95%', height: 18 }} />
          <i className="nt-sk nt-sk--line" style={{ width: '70%', height: 18 }} />
        </div>
      </div>
    </div>
  ))
}

export function AsideSkeleton() {
  return (
    <div className="nt-c nt-box" aria-hidden="true">
      <i className="nt-sk nt-sk--line" style={{ width: '55%', height: 20 }} />
      {[1, 2, 3, 4].map((i) => (
        <div key={i} className="nt-mr">
          <span />
          <i className="nt-sk nt-sk--line" style={{ height: 32 }} />
          <i className="nt-sk nt-mr__im" />
        </div>
      ))}
    </div>
  )
}

/** Mientras se descarga la página del listado. */
export function NewsListSkeleton() {
  return (
    <div className="nt" role="status" aria-label="Cargando noticias">
      <div className="nt-w">
        <div className="nt-head">
          <div>
            <i className="nt-sk nt-sk--line" style={{ width: 120 }} />
            <i className="nt-sk nt-sk--h1" />
            <i className="nt-sk nt-sk--line" style={{ width: '70%', height: 18 }} />
          </div>
          <i className="nt-sk nt-sk--srch" />
        </div>
        <StoriesSkeleton />
        <FeaturedSkeleton />
        <div className="nt-grid nt-grid--full">
          <CardsSkeleton count={3} />
        </div>
      </div>
    </div>
  )
}

export function ArticleBodySkeleton() {
  return (
    <div className="nt-art__sk" role="status" aria-label="Cargando la nota">
      {[100, 96, 98, 72, 0, 100, 94, 60].map((width, i) => (
        <i key={i} className="nt-sk nt-sk--line" style={{ width: `${width}%`, minWidth: 0 }} />
      ))}
    </div>
  )
}

export function NewsDetailSkeleton() {
  return (
    <div className="nt">
      <div className="nt-w">
        <div className="nt-ah" aria-hidden="true">
          <i className="nt-sk nt-sk--line" style={{ width: 180, marginBottom: 22 }} />
          <i className="nt-sk nt-sk--line" style={{ width: 90, height: 26 }} />
          <i className="nt-sk nt-sk--h1" style={{ height: 120 }} />
          <i className="nt-sk nt-sk--line" style={{ width: '80%', height: 20 }} />
        </div>
        <div className="nt-cover nt-sk" aria-hidden="true" />
        <div className="nt-body">
          <span className="nt-rail" />
          <ArticleBodySkeleton />
        </div>
      </div>
    </div>
  )
}
