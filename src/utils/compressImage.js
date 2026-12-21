function loadImage(file) {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file)
    const img = new Image()
    img.onload = () => {
      URL.revokeObjectURL(url)
      resolve(img)
    }
    img.onerror = () => {
      URL.revokeObjectURL(url)
      reject(new Error('No se pudo leer la imagen.'))
    }
    img.src = url
  })
}

/**
 * Redimensiona a ~1600px, exporta JPEG/WebP y descarta EXIF al dibujar en canvas.
 */
export async function compressImageFile(file, { maxEdge = 1600, quality = 0.82 } = {}) {
  const type = String(file?.type || '')
  if (!/^image\/(jpeg|jpg|png|webp)$/i.test(type)) {
    throw new Error('Usá una foto JPG, PNG o WebP.')
  }
  if (file.size > 12 * 1024 * 1024) {
    throw new Error('La foto es demasiado pesada.')
  }
  const img = await loadImage(file)
  const w = img.naturalWidth || img.width
  const h = img.naturalHeight || img.height
  const scale = Math.min(1, maxEdge / Math.max(w, h))
  const cw = Math.max(1, Math.round(w * scale))
  const ch = Math.max(1, Math.round(h * scale))
  const canvas = document.createElement('canvas')
  canvas.width = cw
  canvas.height = ch
  const ctx = canvas.getContext('2d')
  ctx.drawImage(img, 0, 0, cw, ch)
  const preferWebp = type === 'image/webp'
  const blob = await new Promise((resolve) => {
    canvas.toBlob((b) => resolve(b), preferWebp ? 'image/webp' : 'image/jpeg', quality)
  })
  if (!blob) throw new Error('No se pudo comprimir la foto.')
  const ext = preferWebp ? 'webp' : 'jpg'
  return new File([blob], `reporte.${ext}`, { type: blob.type, lastModified: Date.now() })
}
