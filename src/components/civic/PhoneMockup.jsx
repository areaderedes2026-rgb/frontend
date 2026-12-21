export function PhoneMockup() {
  return (
    <div className="mx-auto hidden w-[min(100%,280px)] min-[768px]:block" aria-hidden>
      <div className="civic-phone overflow-hidden rounded-[36px] bg-[#0B1220] p-[10px] shadow-[0_24px_50px_rgba(11,18,32,0.28)]">
        <div className="overflow-hidden rounded-[28px] bg-white">
          <div className="relative h-[168px] bg-[#e7efe4]">
            <div className="absolute inset-0 opacity-70" style={{ backgroundImage: 'linear-gradient(#d5ddd2 1px, transparent 1px), linear-gradient(90deg, #d5ddd2 1px, transparent 1px)', backgroundSize: '28px 28px' }} />
            <div className="civic-phone-pin absolute left-1/2 top-[42%] h-9 w-9 -translate-x-1/2 -translate-y-full rounded-full bg-[#F5C451] shadow-md ring-4 ring-white" />
          </div>
          <div className="space-y-2.5 px-4 py-4">
            <p className="text-[13px] font-bold text-city-ink">Nuevo reporte</p>
            <div className="civic-phone-field flex min-h-10 items-center gap-2 rounded-xl bg-slate-50 px-3 text-[12px] text-city-muted">
              Luminaria apagada
            </div>
            <div className="flex min-h-10 items-center gap-2 rounded-xl bg-slate-50 px-3 text-[12px] text-city-muted">
              Calle 9 de Julio y Belgrano
            </div>
            <div className="civic-phone-photo flex min-h-10 items-center justify-between rounded-xl bg-slate-50 px-3 text-[12px] text-city-muted">
              Foto adjunta
              <span className="civic-phone-check text-[#2F9B6A]">✓</span>
            </div>
            <div className="flex min-h-11 items-center justify-center rounded-full bg-[#F5C451] text-[13px] font-bold text-city-ink">
              Enviar reporte
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
