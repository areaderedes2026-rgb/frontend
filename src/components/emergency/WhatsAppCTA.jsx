import { lazy, Suspense } from 'react'
import { ChatMockup } from './ChatMockup.jsx'

const QrCode = lazy(() => import('./QrCode.jsx').then((m) => ({ default: m.QrCode })))

export function WhatsAppCTA({
  eyebrow,
  title,
  body,
  primaryHref,
  primaryLabel,
  alertsHref,
  alertsLabel,
  mockupNeighbor,
  mockupReply,
}) {
  return (
    <section
      className="min-w-0 rounded-[24px] bg-city-ink p-6 text-white min-[1200px]:rounded-[28px] min-[1200px]:p-[34px]"
      aria-labelledby="titulo-whatsapp-oficial"
    >
      <div className="grid items-center gap-8 min-[768px]:grid-cols-[minmax(0,1fr)_minmax(220px,280px)] min-[1200px]:grid-cols-[minmax(0,290px)_1fr]">
        <div className="min-w-0 min-[1200px]:max-w-[290px]">
          <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-white/55">{eyebrow || 'Canal oficial'}</p>
          <h2
            id="titulo-whatsapp-oficial"
            className="mt-2 font-display text-[28px] font-bold leading-[1.12] min-[1200px]:text-[36px]"
          >
            {title}
          </h2>
          <p className="mt-3 text-[15px] leading-relaxed text-white/78">{body}</p>
          <div className="mt-5 flex flex-col gap-2">
            <a
              href={primaryHref}
              target="_blank"
              rel="noreferrer"
              className="inline-flex min-h-12 w-full items-center justify-center rounded-full bg-white px-5 text-sm font-semibold text-city-ink"
            >
              {primaryLabel}
            </a>
            {alertsHref ? (
              <a
                href={alertsHref}
                target="_blank"
                rel="noreferrer"
                className="inline-flex min-h-12 w-full items-center justify-center rounded-full border border-white/25 px-5 text-sm font-semibold text-white"
              >
                {alertsLabel}
              </a>
            ) : null}
          </div>
          <Suspense fallback={<div className="mt-5 h-[120px] w-[120px] rounded-xl bg-white/10" aria-hidden />}>
            <QrCode className="mt-5" value={primaryHref} alt={`Código QR para abrir WhatsApp: ${primaryHref}`} />
          </Suspense>
        </div>
        <div className="flex justify-center min-[768px]:justify-end">
          <div className="origin-center rotate-[-2deg] min-[1200px]:rotate-[-4deg]">
            <ChatMockup neighbor={mockupNeighbor} reply={mockupReply} />
          </div>
        </div>
      </div>
    </section>
  )
}
