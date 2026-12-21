import { EmergencyContact } from './EmergencyContact.jsx'

export function EmergencyCard({ title, eyebrow, numbers = [], onDesktopCopy, className = '' }) {
  return (
    <section
      className={`min-w-0 rounded-[24px] bg-[#FCE6E6] p-[22px] min-[1200px]:rounded-[28px] min-[1200px]:p-8 ${className}`}
      aria-labelledby="titulo-emergencias-inicio"
    >
      <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-[#E04646]">{eyebrow || 'Emergencias'}</p>
      <h2
        id="titulo-emergencias-inicio"
        className="mt-2 font-display text-[27px] font-bold leading-[1.12] text-[#7A1F1F] min-[1200px]:text-[36px]"
      >
        {title || 'Ayuda inmediata, a un toque.'}
      </h2>
      <div className="mt-5 grid grid-cols-1 gap-3 min-[768px]:grid-cols-2">
        {numbers.map((item, i) => (
          <EmergencyContact key={item.id || item.phone} item={item} delayMs={i * 80} onDesktopCopy={onDesktopCopy} />
        ))}
      </div>
    </section>
  )
}
