import { AnimatePresence, motion } from 'motion/react'
import { useUiOverlay } from '../../context/uiOverlayContext.js'
import { useRadio } from '../../context/radioContext.js'
import { RADIO_CONFIG } from '../../data/radioConfig.js'
import { IconClose } from './cityIcons.jsx'
import { RadioPlayButton } from './RadioPlayButton.jsx'

export function RadioMiniPlayer() {
  const { menuOpen, searchOpen } = useUiOverlay()
  const { visible, label, status, error, volume, setVolume, stop, retry, pageUrl, playing } = useRadio()
  const show = visible && !menuOpen && !searchOpen

  return (
    <AnimatePresence>
      {show ? (
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 16 }}
          transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
          className="pointer-events-none fixed inset-x-0 z-[45] flex justify-center px-3 min-[1200px]:inset-x-auto min-[1200px]:right-5 min-[1200px]:bottom-[6.25rem] min-[1200px]:justify-end"
          style={{ bottom: 'max(1rem, env(safe-area-inset-bottom))' }}
        >
          <div className="pointer-events-auto flex w-full max-w-[420px] items-center gap-3 rounded-full border border-white/12 bg-[#0b1b2b]/92 px-2 py-2 pl-2 pr-2 text-white shadow-city-card backdrop-blur-xl min-[1200px]:w-[380px]">
            <img src={RADIO_CONFIG.artwork} alt="" width={40} height={40} className="h-10 w-10 rounded-full object-cover" />
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-semibold">{label}</p>
              {status === 'error' ? (
                <p className="truncate text-[11px] text-rose-200">{error}</p>
              ) : (
                <p className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.14em] text-white/70">
                  <span className="relative inline-flex h-2 w-2">
                    <span className="absolute inset-0 rounded-full bg-city-alert motion-safe:animate-ping opacity-60" />
                    <span className="relative h-2 w-2 rounded-full bg-city-alert" />
                  </span>
                  {playing ? 'En vivo' : status === 'connecting' ? 'Conectando…' : 'En pausa'}
                </p>
              )}
            </div>
            {status === 'error' ? (
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={retry}
                  className="city-press inline-flex min-h-11 items-center rounded-full bg-white px-3 text-xs font-semibold text-city-ink"
                >
                  Reintentar
                </button>
                {pageUrl ? (
                  <a
                    href={pageUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="hidden text-[11px] font-semibold underline min-[768px]:inline"
                  >
                    Abrir reproductor oficial
                  </a>
                ) : null}
              </div>
            ) : (
              <>
                <input
                  type="range"
                  min="0"
                  max="1"
                  step="0.05"
                  value={volume}
                  onChange={(e) => setVolume(e.target.value)}
                  aria-label="Volumen"
                  className="hidden w-20 accent-sky-300 min-[1200px]:block"
                />
                <RadioPlayButton className="h-10 w-10" />
              </>
            )}
            <button
              type="button"
              onClick={stop}
              aria-label="Cerrar radio"
              className="inline-flex h-10 w-10 items-center justify-center rounded-full text-white/80 hover:bg-white/10"
            >
              <IconClose className="h-4 w-4" />
            </button>
          </div>
        </motion.div>
      ) : null}
    </AnimatePresence>
  )
}
