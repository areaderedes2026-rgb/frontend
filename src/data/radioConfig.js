const envStream = String(import.meta.env.VITE_RADIO_STREAM_URL || '').trim()
const envPage = String(import.meta.env.VITE_RADIO_PAGE_URL || '').trim()

export const RADIO_CONFIG = {
  streamUrl: envStream || 'https://streaming.escuchanosonline.com:7020/stream',
  pageUrl: envPage || 'https://municipalsanfrancisco.sonando.online/',
  label: 'FM San Francisco 88.7',
  artist: 'Radio Municipal de Trancas',
  artwork: '/favicon.png?v=2',
}
