const KEY = 'trancas.hero.lastImage'

export function readHeroImageCache() {
  try {
    const raw = JSON.parse(window.localStorage.getItem(KEY) || '{}')
    return {
      imageUrl: String(raw?.imageUrl || '').trim(),
      mobileImageUrl: String(raw?.mobileImageUrl || '').trim(),
    }
  } catch {
    return { imageUrl: '', mobileImageUrl: '' }
  }
}

export function writeHeroImageCache({ imageUrl, mobileImageUrl }) {
  const next = {
    imageUrl: String(imageUrl || '').trim(),
    mobileImageUrl: String(mobileImageUrl || '').trim(),
  }
  if (!next.imageUrl) return
  try {
    window.localStorage.setItem(KEY, JSON.stringify(next))
  } catch {
    /* ignore */
  }
}
