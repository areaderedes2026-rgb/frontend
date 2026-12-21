import { CategoryPicker } from './CategoryPicker.jsx'
import { PhoneMockup } from './PhoneMockup.jsx'

export function ReportCTA({
  categories = [],
  onCategory,
  onOpen,
  trackSlot,
}) {
  return (
    <article className="overflow-hidden rounded-[24px] bg-[#FDF2DC] p-6 min-[1200px]:rounded-[28px] min-[1200px]:p-9">
      <div className="grid items-center gap-8 min-[768px]:grid-cols-[1fr_minmax(200px,240px)] min-[1200px]:grid-cols-2">
        <div>
          <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-[#9A7426]">Reportá en 3 pasos</p>
          <h3 className="mt-2 font-display text-[28px] font-bold leading-[1.08] tracking-[-0.03em] text-city-ink min-[1200px]:text-[40px]">
            ¿Viste algo que hay que arreglar?
          </h3>
          <p className="mt-3 max-w-[36ch] text-[15px] leading-relaxed text-city-muted">
            Sacá una foto, marcá el lugar y enviá. Te avisamos cuando esté resuelto.
          </p>
          <div className="mt-5">
            <CategoryPicker featured categories={categories.slice(0, 4)} onChange={onCategory} />
          </div>
          <div className="mt-4">{trackSlot}</div>
          <button
            type="button"
            onClick={onOpen}
            className="mt-4 inline-flex min-h-12 w-full items-center justify-center rounded-full bg-city-ink px-5 text-sm font-semibold text-white min-[768px]:w-auto"
          >
            Hacer un reporte →
          </button>
        </div>
        <PhoneMockup />
      </div>
    </article>
  )
}
