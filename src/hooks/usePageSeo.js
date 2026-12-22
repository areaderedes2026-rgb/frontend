import { useEffect } from 'react'

/** En una entrada directa la etiqueta todavía no existe: se crea. */
function ensureTag(tag, attribute, value) {
  let node = document.head.querySelector(`${tag}[${attribute}="${value}"]`)
  if (!node) {
    node = document.createElement(tag)
    node.setAttribute(attribute, value)
    document.head.appendChild(node)
  }
  return node
}

function setMeta(attribute, name, content) {
  ensureTag('meta', attribute, name).setAttribute('content', content)
}

export function usePageSeo({ title, description, image, jsonLd } = {}) {
  useEffect(() => {
    const url = window.location.origin + window.location.pathname
    ensureTag('link', 'rel', 'canonical').setAttribute('href', url)
    setMeta('name', 'twitter:card', 'summary_large_image')
    setMeta('property', 'og:type', 'article')
    setMeta('property', 'og:url', url)
    if (title) {
      document.title = title
      setMeta('property', 'og:title', title)
      setMeta('name', 'twitter:title', title)
    }
    if (description) {
      setMeta('name', 'description', description)
      setMeta('property', 'og:description', description)
      setMeta('name', 'twitter:description', description)
    }
    if (image) {
      const abs = image.startsWith('http') ? image : `${window.location.origin}${image}`
      setMeta('property', 'og:image', abs)
      setMeta('name', 'twitter:image', abs)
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
