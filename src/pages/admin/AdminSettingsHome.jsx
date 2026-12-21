import { useCallback, useEffect, useMemo, useState } from 'react'
import { AdminFloatingSaveBar } from '../../components/admin/AdminFloatingSaveBar.jsx'
import { AdminPageShell } from '../../components/admin/AdminPageShell.jsx'
import { SingleImageUploadField } from '../../components/admin/SingleImageUploadField.jsx'
import { CityHero } from '../../components/city/CityHero.jsx'
import { Toast } from '../../components/ui/Toast.jsx'
import { formErrorClass, inputClass, labelClass } from '../../components/ui/formStyles.js'
import { DEFAULT_HOME_HERO_CONTENT, mergeHomeHeroContent } from '../../data/homeHeroContent.js'
import { DEFAULT_HOME_LIVE_CONTENT, mergeHomeLiveContent } from '../../data/homeLiveContent.js'
import { useContentEditorConcurrencyConflict } from '../../hooks/useContentEditorConcurrencyConflict.jsx'
import { fetchHomeHeroContent, updateHomeHeroContent } from '../../services/homeHeroService.js'
import { fetchHomeLiveContent, updateHomeLiveContent } from '../../services/homeLiveService.js'
import { isApiConfigured } from '../../utils/apiConfig.js'

function cleanText(value) {
  return String(value || '').trim()
}

function clampOpacity(value) {
  return Math.min(90, Math.max(0, Math.round(Number(value) || 0)))
}

function activeSlideFrom(hero) {
  const slides = Array.isArray(hero?.slides) ? hero.slides : []
  return (
    slides.find((slide) => slide.id === hero.activeSlideId) ||
    slides.find((slide) => slide.isActive !== false) ||
    slides[0] ||
    DEFAULT_HOME_HERO_CONTENT.slides[0]
  )
}

function snapshotOf(hero, live) {
  const slide = activeSlideFrom(hero)
  return JSON.stringify({
    headlineLine1: cleanText(live.headlineLine1),
    headlineLine2: cleanText(live.headlineLine2),
    imageUrl: cleanText(slide.imageUrl),
    mobileImageUrl: cleanText(slide.mobileImageUrl),
    imageAlt: cleanText(slide.imageAlt),
    overlayOpacity: clampOpacity(slide.overlayOpacity),
  })
}

export function AdminSettingsHome() {
  const [hero, setHero] = useState(() => mergeHomeHeroContent(DEFAULT_HOME_HERO_CONTENT, {}))
  const [live, setLive] = useState(() => mergeHomeLiveContent(DEFAULT_HOME_LIVE_CONTENT, {}))
  const [heroUpdatedAt, setHeroUpdatedAt] = useState(null)
  const [liveUpdatedAt, setLiveUpdatedAt] = useState(null)
  const [savedSnapshot, setSavedSnapshot] = useState(() =>
    snapshotOf(
      mergeHomeHeroContent(DEFAULT_HOME_HERO_CONTENT, {}),
      mergeHomeLiveContent(DEFAULT_HOME_LIVE_CONTENT, {}),
    ),
  )
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [toast, setToast] = useState(null)
  const [previewMode, setPreviewMode] = useState('desktop')

  const dismissToast = useCallback(() => setToast(null), [])
  const slide = useMemo(() => activeSlideFrom(hero), [hero])
  const dirty = snapshotOf(hero, live) !== savedSnapshot
  const overlay = clampOpacity(slide.overlayOpacity)

  const previewHero = useMemo(
    () =>
      mergeHomeHeroContent(DEFAULT_HOME_HERO_CONTENT, {
        ...hero,
        displayMode: 'single',
        slides: [{ ...slide, overlayOpacity: overlay, isActive: true }],
        activeSlideId: slide.id,
      }),
    [hero, overlay, slide],
  )
  const previewLive = useMemo(() => mergeHomeLiveContent(DEFAULT_HOME_LIVE_CONTENT, live), [live])

  const loadFromServer = useCallback(async () => {
    const [heroRemote, liveRemote] = await Promise.all([
      fetchHomeHeroContent(),
      fetchHomeLiveContent(),
    ])
    const nextHero = mergeHomeHeroContent(DEFAULT_HOME_HERO_CONTENT, heroRemote || {})
    const nextLive = mergeHomeLiveContent(DEFAULT_HOME_LIVE_CONTENT, liveRemote || {})
    setHero(nextHero)
    setLive(nextLive)
    setHeroUpdatedAt(heroRemote?.updatedAt || null)
    setLiveUpdatedAt(liveRemote?.updatedAt || null)
    setSavedSnapshot(snapshotOf(nextHero, nextLive))
    setError('')
  }, [])

  const persistContent = useCallback(
    async ({ forceOverwrite = false } = {}) => {
      const currentSlide = activeSlideFrom(hero)
      const slides = (hero.slides || []).map((item) =>
        item.id === currentSlide.id
          ? {
              ...item,
              imageUrl: cleanText(currentSlide.imageUrl),
              mobileImageUrl: cleanText(currentSlide.mobileImageUrl),
              imageAlt: cleanText(currentSlide.imageAlt),
              overlayOpacity: clampOpacity(currentSlide.overlayOpacity),
              isActive: true,
            }
          : item,
      )

      const heroPayload = {
        expectedUpdatedAt: heroUpdatedAt,
        forceOverwrite,
        displayMode: 'single',
        activeSlideId: currentSlide.id,
        autoplayEnabled: hero.autoplayEnabled !== false,
        autoplaySeconds: hero.autoplaySeconds || 6,
        newsOverlay: hero.newsOverlay,
        highlights: hero.highlights,
        slides: slides.length
          ? slides
          : [
              {
                ...DEFAULT_HOME_HERO_CONTENT.slides[0],
                ...currentSlide,
                overlayOpacity: clampOpacity(currentSlide.overlayOpacity),
              },
            ],
      }

      const livePayload = {
        expectedUpdatedAt: liveUpdatedAt,
        forceOverwrite,
        headlineLine1: cleanText(live.headlineLine1),
        headlineLine2: cleanText(live.headlineLine2),
        assistantPlaceholder: live.assistantPlaceholder,
        assistantPlaceholderMobile: live.assistantPlaceholderMobile,
        chips: live.chips,
        pharmacy: live.pharmacy,
        waste: live.waste,
        radio: live.radio,
      }

      const [savedHero, savedLive] = await Promise.all([
        updateHomeHeroContent(heroPayload),
        updateHomeLiveContent(livePayload),
      ])
      const nextHero = mergeHomeHeroContent(DEFAULT_HOME_HERO_CONTENT, savedHero || heroPayload)
      const nextLive = mergeHomeLiveContent(DEFAULT_HOME_LIVE_CONTENT, savedLive || livePayload)
      setHero(nextHero)
      setLive(nextLive)
      setHeroUpdatedAt(savedHero?.updatedAt || null)
      setLiveUpdatedAt(savedLive?.updatedAt || null)
      setSavedSnapshot(snapshotOf(nextHero, nextLive))
      setError('')
      setToast({ type: 'success', message: 'Portada actualizada. Ya se ve en el sitio público.' })
    },
    [hero, heroUpdatedAt, live, liveUpdatedAt],
  )

  const { conflictDialog, handleConflict } = useContentEditorConcurrencyConflict({
    reloadFromServer: loadFromServer,
    persistContent,
    entityLabel: 'la portada del inicio',
    onReloadSuccess: () =>
      setToast({ type: 'success', message: 'Se cargó la última versión del servidor.' }),
    onReloadError: (e) =>
      setToast({ type: 'error', message: e.message || 'No se pudo recargar la portada.' }),
    onForceSaveError: (e) => {
      const message = e.message || 'No se pudo guardar la portada.'
      setError(message)
      setToast({ type: 'error', message })
    },
  })

  useEffect(() => {
    if (!isApiConfigured()) {
      setLoading(false)
      return
    }
    let cancelled = false
    async function load() {
      setLoading(true)
      try {
        await loadFromServer()
      } catch (e) {
        if (!cancelled) setError(e.message || 'No se pudo cargar la portada.')
      } finally {
        if (!cancelled) setLoading(false)
      }
    }
    void load()
    return () => {
      cancelled = true
    }
  }, [loadFromServer])

  async function handleSave() {
    if (!isApiConfigured()) {
      setToast({ type: 'error', message: 'No hay conexión con el backend para guardar.' })
      return
    }
    setSaving(true)
    setError('')
    try {
      await persistContent()
    } catch (e) {
      if (handleConflict(e)) return
      const message = e.message || 'No se pudo guardar la portada.'
      setError(message)
      setToast({ type: 'error', message })
    } finally {
      setSaving(false)
    }
  }

  function patchSlide(field, value) {
    setHero((prev) => {
      const current = activeSlideFrom(prev)
      const slides = (prev.slides || []).map((item) =>
        item.id === current.id ? { ...item, [field]: value } : item,
      )
      return { ...prev, slides: slides.length ? slides : [{ ...current, [field]: value }] }
    })
  }

  return (
    <>
      {toast ? <Toast variant={toast.type} message={toast.message} onDismiss={dismissToast} /> : null}
      {conflictDialog}
      <AdminFloatingSaveBar
        open={dirty}
        title="Hay cambios en la portada"
        message="Guardá para publicarlos en el inicio del sitio."
        saving={saving}
        disabled={loading || !isApiConfigured()}
        onSave={() => void handleSave()}
      />

      <AdminPageShell
        showBackLink={false}
        eyebrow="Inicio del sitio"
        title="Portada"
        subtitle="Así se ve el hero público. Cambiá el titular, las fotos y qué tan oscura queda la imagen para que el texto se lea bien."
        maxWidthClass="max-w-[88rem]"
        variant="plain"
      >
        {!isApiConfigured() ? (
          <div className="mb-4 rounded-2xl border border-amber-200 bg-amber-50 px-5 py-4 text-sm text-amber-900">
            Esta sección necesita el backend encendido para guardar.
          </div>
        ) : null}
        {error ? (
          <p className={`${formErrorClass} mb-4`} role="alert">
            {error}
          </p>
        ) : null}

        <div className={`grid gap-6 min-[1200px]:grid-cols-[minmax(0,1.35fr)_minmax(320px,0.9fr)] ${dirty ? 'pb-24' : ''}`}>
          <section className="min-w-0">
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-sm font-semibold text-slate-900">Vista previa</h2>
              <div className="flex rounded-full border border-slate-200 bg-white p-1 text-xs font-semibold">
                <button
                  type="button"
                  className={`min-h-9 rounded-full px-3 ${previewMode === 'desktop' ? 'bg-slate-900 text-white' : 'text-slate-600'}`}
                  onClick={() => setPreviewMode('desktop')}
                >
                  Escritorio
                </button>
                <button
                  type="button"
                  className={`min-h-9 rounded-full px-3 ${previewMode === 'mobile' ? 'bg-slate-900 text-white' : 'text-slate-600'}`}
                  onClick={() => setPreviewMode('mobile')}
                >
                  Celular
                </button>
              </div>
            </div>
            <div
              className={`pointer-events-none overflow-hidden rounded-[28px] bg-slate-900 shadow-lg ring-1 ring-slate-200 ${
                previewMode === 'mobile' ? 'mx-auto max-w-[390px]' : ''
              }`}
            >
              {loading ? (
                <div className="flex h-[420px] items-center justify-center text-sm text-white/70">
                  Cargando portada…
                </div>
              ) : (
                <CityHero
                  preview
                  previewDevice={previewMode}
                  heroContent={previewHero}
                  liveContent={previewLive}
                  events={[]}
                  loading={false}
                />
              )}
            </div>
            <p className="mt-3 text-sm text-slate-500">
              El panel «Ahora en Trancas» (recolección, radio y eventos) se completa con datos reales del sitio.
              La radio y los avisos se editan en Inicio en vivo y Barrios.
            </p>
          </section>

          <form
            className="min-w-0 space-y-5"
            onSubmit={(event) => {
              event.preventDefault()
              void handleSave()
            }}
          >
            <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
              <h2 className="text-base font-semibold text-slate-900">Titular</h2>
              <p className="mt-1 text-sm text-slate-500">Las dos líneas grandes sobre la foto.</p>
              <div className="mt-4 grid gap-4">
                <label className={labelClass}>
                  Primera línea
                  <input
                    className={inputClass}
                    value={live.headlineLine1}
                    maxLength={40}
                    disabled={loading || saving}
                    onChange={(e) => setLive((prev) => ({ ...prev, headlineLine1: e.target.value }))}
                    placeholder="Trancas,"
                  />
                </label>
                <label className={labelClass}>
                  Segunda línea (celeste)
                  <input
                    className={inputClass}
                    value={live.headlineLine2}
                    maxLength={48}
                    disabled={loading || saving}
                    onChange={(e) => setLive((prev) => ({ ...prev, headlineLine2: e.target.value }))}
                    placeholder="tierra gaucha."
                  />
                </label>
              </div>
            </section>

            <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
              <h2 className="text-base font-semibold text-slate-900">Fotos</h2>
              <p className="mt-1 text-sm text-slate-500">
                Subí una imagen ancha para computadora. Si en el celular se recorta mal, cargá otra vertical.
              </p>
              <div className="mt-4 space-y-4">
                <SingleImageUploadField
                  label="Imagen de escritorio"
                  helpText="Horizontal. Recomendado 1920 × 1080 o más."
                  value={slide.imageUrl}
                  onChange={(url) => patchSlide('imageUrl', url)}
                  disabled={loading || saving}
                />
                <SingleImageUploadField
                  label="Imagen de celular (opcional)"
                  helpText="Si queda vacía, se usa la de escritorio."
                  value={slide.mobileImageUrl}
                  onChange={(url) => patchSlide('mobileImageUrl', url)}
                  disabled={loading || saving}
                />
                <label className={labelClass}>
                  Descripción de la imagen
                  <input
                    className={inputClass}
                    value={slide.imageAlt || ''}
                    disabled={loading || saving}
                    onChange={(e) => patchSlide('imageAlt', e.target.value)}
                    placeholder="Paisaje de Trancas"
                  />
                </label>
              </div>
            </section>

            <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
              <h2 className="text-base font-semibold text-slate-900">Oscuridad de la foto</h2>
              <p className="mt-1 text-sm text-slate-500">
                Subí el valor si el texto no se lee. Bajalo si la foto ya es oscura.
              </p>
              <label className={`${labelClass} mt-4`}>
                Overlay {overlay}%
                <input
                  type="range"
                  min={0}
                  max={90}
                  step={5}
                  className="mt-3 w-full accent-sky-700"
                  value={overlay}
                  disabled={loading || saving}
                  onChange={(e) => patchSlide('overlayOpacity', Number(e.target.value))}
                />
              </label>
            </section>

            <button
              type="submit"
              disabled={loading || saving || !dirty || !isApiConfigured()}
              className="inline-flex min-h-11 w-full items-center justify-center rounded-xl bg-sky-700 px-5 text-sm font-semibold text-white hover:bg-sky-800 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {saving ? 'Guardando…' : dirty ? 'Guardar portada' : 'Sin cambios'}
            </button>
          </form>
        </div>
      </AdminPageShell>
    </>
  )
}
