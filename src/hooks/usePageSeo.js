import { useEffect } from 'react'

export function usePageSeo({ title, description, image, jsonLd } = {}) {
  useEffect(() => {
    const canonical = document.head.querySelector('link[rel="canonical"]')
    if (canonical) canonical.setAttribute('href', window.location.href)
    document.head.querySelector('meta[property="og:type"]')?.setAttribute('content', 'article')
    document.head.querySelector('meta[property="og:url"]')?.setAttribute('content', window.location.href)
    if (title) {
      document.title = title
      document.head.querySelector('meta[property="og:title"]')?.setAttribute('content', title)
      document.head.querySelector('meta[name="twitter:title"]')?.setAttribute('content', title)
    }
    if (description) {
      document.head.querySelector('meta[name="description"]')?.setAttribute('content', description)
      document.head.querySelector('meta[property="og:description"]')?.setAttribute('content', description)
      document.head.querySelector('meta[name="twitter:description"]')?.setAttribute('content', description)
    }
    if (image) {
      const abs = image.startsWith('http') ? image : `${window.location.origin}${image}`
      document.head.querySelector('meta[property="og:image"]')?.setAttribute('content', abs)
      document.head.querySelector('meta[name="twitter:image"]')?.setAttribute('content', abs)
    }
    let node
    if (jsonLd) {
      node = document.getElementById('seo-page-jsonld')
      if (!node) {
        node = document.createElement('script')
        node.type = 'application/ld+json'
        node.id = 'seo-page-jsonld'
        document.head.appendChild(node)
      }
      node.text = JSON.stringify(jsonLd)
    }
    return () => {
      if (node) node.remove()
    }
  }, [title, description, image, jsonLd])
}
