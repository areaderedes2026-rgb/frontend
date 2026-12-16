import { ROUTES } from '../utils/constants.js'

export const HOME_HIGHLIGHT_ICONS = ['tourism', 'gastronomy', 'lodging', 'church', 'map', 'news']

export const DEFAULT_HOME_NEWS_OVERLAY = {
  enabled: true,
  count: 6,
  autoplayEnabled: true,
  autoplaySeconds: 7,
}

export const DEFAULT_HOME_HIGHLIGHTS = {
  enabled: true,
  eyebrow: 'Municipalidad de Trancas',
  title: 'Trancas tierra gaucha',
  items: [
    {
      id: 'turismo',
      title: 'Turismo',
      href: ROUTES.turismo,
      imageUrl: '',
      icon: 'tourism',
    },
    {
      id: 'gastronomia',
      title: 'Gastronomía local',
      href: ROUTES.catalogoGastronomico,
      imageUrl: '',
      icon: 'gastronomy',
    },
    {
      id: 'hospedajes',
      title: 'Hospedajes',
      href: ROUTES.catalogoHospedajes,
      imageUrl: '',
      icon: 'lodging',
    },
  ],
}

export const DEFAULT_HOME_HERO_CONTENT = {
  displayMode: 'single',
  activeSlideId: 'trancas-tierra-gaucha',
  autoplayEnabled: true,
  autoplaySeconds: 6,
  newsOverlay: { ...DEFAULT_HOME_NEWS_OVERLAY },
  highlights: {
    ...DEFAULT_HOME_HIGHLIGHTS,
    items: DEFAULT_HOME_HIGHLIGHTS.items.map((item) => ({ ...item })),
  },
  slides: [
    {
      id: 'trancas-tierra-gaucha',
      eyebrow: 'Municipalidad de Trancas',
      title: 'Trancas tierra gaucha',
      subtitle: '',
      imageUrl: '/rio.jpeg',
      mobileImageUrl: '',
      imageAlt: 'Paisaje de Trancas',
      overlayOpacity: 65,
      showEyebrow: true,
      showTitle: true,
      showSubtitle: false,
      showPrimaryButton: true,
      primaryLabel: 'Realizar consulta',
      primaryHref: ROUTES.atencionCiudadano,
      showSecondaryButton: true,
      secondaryLabel: 'Ver servicios',
      secondaryHref: ROUTES.services,
      textAlign: 'left',
      desktopTextAlign: 'left',
      mobileTextAlign: 'center',
      isActive: true,
      sortOrder: 10,
    },
  ],
}

function cleanText(value, maxLen = 0) {
  const out = String(value || '').trim()
  if (!maxLen) return out
  return out.slice(0, maxLen)
}

function cleanNumber(value, fallback) {
  const n = Number(value)
  return Number.isFinite(n) ? n : fallback
}

function cleanBool(value, fallback = true) {
  return typeof value === 'boolean' ? value : fallback
}

function cleanAlign(value, fallback = 'left') {
  return ['left', 'center', 'right'].includes(value) ? value : fallback
}

function mapHighlightItem(raw, fallback, index) {
  const base = fallback || {}
  const iconRaw = cleanText(raw?.icon ?? base.icon, 40)
  const icon = HOME_HIGHLIGHT_ICONS.includes(iconRaw) ? iconRaw : 'tourism'
  return {
    id: cleanText(raw?.id || base.id || `acceso-${index + 1}`, 80),
    title: cleanText(raw?.title ?? base.title, 80),
    href: cleanText(raw?.href ?? base.href, 2048),
    imageUrl: cleanText(raw?.imageUrl ?? base.imageUrl, 2048),
    icon,
  }
}

function mapNewsOverlay(raw, fallback = DEFAULT_HOME_NEWS_OVERLAY) {
  const src = raw && typeof raw === 'object' ? raw : {}
  return {
    enabled: cleanBool(src.enabled, fallback.enabled !== false),
    count: Math.min(8, Math.max(1, Math.round(cleanNumber(src.count, fallback.count || 6)))),
    autoplayEnabled: cleanBool(src.autoplayEnabled, fallback.autoplayEnabled !== false),
    autoplaySeconds: Math.min(
      30,
      Math.max(4, Math.round(cleanNumber(src.autoplaySeconds, fallback.autoplaySeconds || 7))),
    ),
  }
}

function mapHighlights(raw, fallback = DEFAULT_HOME_HIGHLIGHTS) {
  const src = raw && typeof raw === 'object' ? raw : {}
  const incomingItems = Array.isArray(src.items) ? src.items : null
  const baseItems = fallback.items || DEFAULT_HOME_HIGHLIGHTS.items
  const items = (incomingItems && incomingItems.length ? incomingItems : baseItems)
    .slice(0, 4)
    .map((item, idx) => mapHighlightItem(item, baseItems[idx], idx))
    .filter((item) => item.title && item.href)

  return {
    enabled: cleanBool(src.enabled, fallback.enabled !== false),
    eyebrow: cleanText(src.eyebrow ?? fallback.eyebrow, 120),
    title: cleanText(src.title ?? fallback.title, 180),
    items: items.length ? items : baseItems.map((item, idx) => mapHighlightItem(item, item, idx)),
  }
}

function mapSlide(raw, fallback, index) {
  const base = fallback || {}
  const id = cleanText(raw?.id || base.id || `banner-${index + 1}`, 80)
  const legacyAlign = cleanAlign(raw?.textAlign, cleanAlign(base.textAlign, 'left'))
  const desktopTextAlign = cleanAlign(
    raw?.desktopTextAlign,
    cleanAlign(base.desktopTextAlign, legacyAlign),
  )
  const mobileTextAlign = cleanAlign(
    raw?.mobileTextAlign,
    cleanAlign(base.mobileTextAlign, desktopTextAlign),
  )

  return {
    id,
    eyebrow: cleanText(raw?.eyebrow ?? base.eyebrow, 120),
    title: cleanText(raw?.title ?? base.title, 180),
    subtitle: cleanText(raw?.subtitle ?? base.subtitle, 600),
    imageUrl: cleanText(raw?.imageUrl ?? base.imageUrl, 2048),
    mobileImageUrl: cleanText(raw?.mobileImageUrl ?? base.mobileImageUrl, 2048),
    imageAlt: cleanText(raw?.imageAlt ?? base.imageAlt, 180),
    overlayOpacity: Math.min(
      90,
      Math.max(0, Math.round(cleanNumber(raw?.overlayOpacity, cleanNumber(base.overlayOpacity, 65)))),
    ),
    showEyebrow: cleanBool(raw?.showEyebrow, base.showEyebrow !== false),
    showTitle: cleanBool(raw?.showTitle, base.showTitle !== false),
    showSubtitle: cleanBool(raw?.showSubtitle, base.showSubtitle !== false),
    showPrimaryButton: cleanBool(raw?.showPrimaryButton, base.showPrimaryButton !== false),
    primaryLabel: cleanText(raw?.primaryLabel ?? base.primaryLabel, 80),
    primaryHref: cleanText(raw?.primaryHref ?? base.primaryHref, 2048),
    showSecondaryButton: cleanBool(raw?.showSecondaryButton, base.showSecondaryButton !== false),
    secondaryLabel: cleanText(raw?.secondaryLabel ?? base.secondaryLabel, 80),
    secondaryHref: cleanText(raw?.secondaryHref ?? base.secondaryHref, 2048),
    textAlign: desktopTextAlign,
    desktopTextAlign,
    mobileTextAlign,
    isActive: cleanBool(raw?.isActive, base.isActive !== false),
    sortOrder: Math.max(0, Math.round(cleanNumber(raw?.sortOrder, cleanNumber(base.sortOrder, index * 10)))),
  }
}

export function mergeHomeHeroContent(base, incoming) {
  if (!incoming || typeof incoming !== 'object') return base

  const slidesIncoming = Array.isArray(incoming.slides) ? incoming.slides : []
  const slides = slidesIncoming.length
    ? slidesIncoming.map((slide, idx) => mapSlide(slide, base?.slides?.[idx], idx))
    : base.slides.map((slide, idx) => mapSlide(slide, slide, idx))

  const activeSlideId = cleanText(incoming.activeSlideId || base.activeSlideId, 80)

  return {
    displayMode: incoming.displayMode === 'carousel' ? 'carousel' : 'single',
    activeSlideId: slides.some((slide) => slide.id === activeSlideId)
      ? activeSlideId
      : slides[0]?.id || '',
    autoplayEnabled: cleanBool(incoming.autoplayEnabled, base.autoplayEnabled !== false),
    autoplaySeconds: Math.min(
      30,
      Math.max(3, Math.round(cleanNumber(incoming.autoplaySeconds, base.autoplaySeconds || 6))),
    ),
    newsOverlay: mapNewsOverlay(incoming.newsOverlay, base.newsOverlay || DEFAULT_HOME_NEWS_OVERLAY),
    highlights: mapHighlights(incoming.highlights, base.highlights || DEFAULT_HOME_HIGHLIGHTS),
    slides,
    updatedAt: incoming.updatedAt || null,
  }
}

export function getActiveHomeHeroSlides(content) {
  const merged = mergeHomeHeroContent(DEFAULT_HOME_HERO_CONTENT, content || {})
  const activeSlides = merged.slides
    .filter((slide) => slide.isActive !== false)
    .sort((a, b) => (Number(a.sortOrder) || 0) - (Number(b.sortOrder) || 0))

  if (merged.displayMode !== 'carousel') {
    const selected = activeSlides.find((slide) => slide.id === merged.activeSlideId)
    return selected ? [selected] : activeSlides.slice(0, 1)
  }

  return activeSlides.length ? activeSlides : merged.slides.slice(0, 1)
}
