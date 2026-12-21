import { useEffect, useState } from 'react'
import QRCode from 'qrcode'

export function QrCode({ value, alt = '', size = 96, className = '' }) {
  const [src, setSrc] = useState('')

  useEffect(() => {
    if (!value) {
      setSrc('')
      return undefined
    }
    let cancelled = false
    QRCode.toDataURL(value, {
      margin: 1,
      width: size * 2,
      color: { dark: '#0b1b2b', light: '#ffffff' },
      errorCorrectionLevel: 'M',
    })
      .then((url) => {
        if (!cancelled) setSrc(url)
      })
      .catch(() => {
        if (!cancelled) setSrc('')
      })
    return () => {
      cancelled = true
    }
  }, [value, size])

  if (!value) return null

  return (
    <figure className={`m-0 hidden min-[1200px]:flex items-center gap-3 ${className}`}>
      {src ? (
        <img src={src} alt={alt || `Código QR: ${value}`} width={size} height={size} className="h-24 w-24 rounded-xl bg-white p-1" />
      ) : (
        <div className="h-24 w-24 rounded-xl bg-white/10" aria-hidden />
      )}
      <figcaption className="max-w-[11rem] text-[12px] leading-snug text-white/70">Escaneá para abrir en tu celular</figcaption>
    </figure>
  )
}
