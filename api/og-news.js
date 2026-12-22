import { readFile } from 'node:fs/promises'
import { join } from 'node:path'

const CRAWLER_RE =
  /facebookexternalhit|Facebot|Twitterbot|WhatsApp|LinkedInBot|Slackbot|TelegramBot|Discordbot|Pinterest|Googlebot|bingbot|Applebot|ia_archiver|preview/i

function escapeHtml(value) {
  return String(value || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
}

function ogImage(url) {
  const src = String(url || '').trim()
  if (!src) return ''
  const match = src.match(/^(https?:\/\/res\.cloudinary\.com\/[^/]+\/image\/upload\/)(.+)$/i)
  if (!match) return src
  const rest = match[2].replace(/^(?:[^/]+\/)*(v\d+\/)/, '$1')
  return `${match[1]}c_fill,w_1200,h_630,f_auto,q_auto/${rest}`
}

function parseId(idSlug) {
  const raw = decodeURIComponent(String(idSlug || '').trim())
  const match = raw.match(/^(\d+)/)
  return match ? match[1] : raw
}

async function readIndexHtml() {
  const candidates = [
    join(process.cwd(), 'index.html'),
    join(process.cwd(), 'dist', 'index.html'),
    join(process.cwd(), '.vercel', 'output', 'static', 'index.html'),
  ]
  for (const file of candidates) {
    try {
      return await readFile(file, 'utf8')
    } catch {
      // siguiente
    }
  }
  return null
}

function injectMeta(html, tags) {
  const block = tags.join('\n    ')
  if (/<\/head>/i.test(html)) {
    return html.replace(/<\/head>/i, `    ${block}\n  </head>`)
  }
  return `${tags.join('\n')}\n${html}`
}

export default async function handler(req, res) {
  const proto = req.headers['x-forwarded-proto'] || 'https'
  const host = req.headers.host || ''
  const origin = `${proto}://${host}`
  const idSlug = req.query.idSlug || String(req.url || '').split('?')[0].replace(/^\/noticias\/?/, '')
  const ua = req.headers['user-agent'] || ''
  const isCrawler = CRAWLER_RE.test(ua)

  let html = await readIndexHtml()
  if (!html) {
    try {
      const fetched = await fetch(`${origin}/index.html`)
      html = await fetched.text()
    } catch {
      html = '<!doctype html><html><head></head><body><div id="root"></div></body></html>'
    }
  }

  if (!isCrawler) {
    res.setHeader('Content-Type', 'text/html; charset=utf-8')
    res.setHeader('Cache-Control', 'public, max-age=60')
    res.status(200).send(html)
    return
  }

  const apiBase = String(process.env.API_URL || process.env.VITE_API_URL || '').replace(/\/$/, '')
  const newsId = parseId(idSlug)
  let item = null
  if (apiBase && newsId) {
    try {
      const newsRes = await fetch(`${apiBase}/api/news/${encodeURIComponent(newsId)}`)
      if (newsRes.ok) item = await newsRes.json()
    } catch {
      item = null
    }
  }

  if (item) {
    const slug = item.slug || 'noticia'
    const canonical = `${origin}/noticias/${item.id}-${slug}`
    const title = escapeHtml(item.seoTitle || `${item.title} | Municipalidad de Trancas`)
    const description = escapeHtml(
      item.seoDescription || item.summary || 'Noticia oficial de la Municipalidad de Trancas.',
    )
    const image = ogImage(item.imageUrl) || `${origin}/favicon.png?v=2`
    const published = item.publishedAt || ''
    html = injectMeta(html, [
      `<title>${title}</title>`,
      `<link rel="canonical" href="${canonical}" />`,
      `<meta name="description" content="${description}" />`,
      `<meta property="og:type" content="article" />`,
      `<meta property="og:site_name" content="Municipalidad de Trancas" />`,
      `<meta property="og:title" content="${title}" />`,
      `<meta property="og:description" content="${description}" />`,
      `<meta property="og:url" content="${canonical}" />`,
      `<meta property="og:image" content="${escapeHtml(image)}" />`,
      `<meta property="og:image:width" content="1200" />`,
      `<meta property="og:image:height" content="630" />`,
      published ? `<meta property="article:published_time" content="${escapeHtml(published)}" />` : '',
      `<meta name="twitter:card" content="summary_large_image" />`,
      `<meta name="twitter:title" content="${title}" />`,
      `<meta name="twitter:description" content="${description}" />`,
      `<meta name="twitter:image" content="${escapeHtml(image)}" />`,
    ].filter(Boolean))
  }

  res.setHeader('Content-Type', 'text/html; charset=utf-8')
  res.setHeader('Cache-Control', 'public, max-age=300')
  res.status(200).send(html)
}
