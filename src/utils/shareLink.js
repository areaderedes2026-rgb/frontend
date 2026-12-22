/** Comparte por el canal elegido. Devuelve `false` si no se pudo o la persona canceló. */
export async function shareLink(channel, { title, url }) {
  const open = (href) => window.open(href, '_blank', 'noopener')
  const [text, link] = [encodeURIComponent(title), encodeURIComponent(url)]
  try {
    if (channel === 'whatsapp') open(`https://wa.me/?text=${text}%20${link}`)
    if (channel === 'facebook') open(`https://www.facebook.com/sharer/sharer.php?u=${link}`)
    if (channel === 'twitter') open(`https://twitter.com/intent/tweet?text=${text}&url=${link}`)
    if (channel === 'native') await navigator.share({ title, url })
    if (channel === 'copy_link') await navigator.clipboard.writeText(url)
    return true
  } catch {
    return false
  }
}
