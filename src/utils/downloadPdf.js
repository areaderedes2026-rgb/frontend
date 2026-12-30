import { foldText } from '../data/neighborhoodsContent.js'

/** Los PDF subidos al panel se guardan sin extensión: se bajan con nombre y tipo para que se puedan abrir. */
export async function downloadPdf(url, name) {
  const res = await fetch(url)
  if (!res.ok) throw new Error('No se pudo descargar el PDF.')
  const link = document.createElement('a')
  link.href = URL.createObjectURL(new Blob([await res.arrayBuffer()], { type: 'application/pdf' }))
  link.download = `${foldText(name).replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'documento'}.pdf`
  link.click()
  window.setTimeout(() => URL.revokeObjectURL(link.href), 60_000)
}
