import { useNavigate } from 'react-router-dom'
import { newsDetailPath } from '../utils/newsUrls.js'

const MAX_WAIT_MS = 600

function whenCoverIsReady(id) {
  return new Promise((resolve) => {
    const start = Date.now()
    const check = () => {
      const found = document.querySelector(`[data-news-cover="${id}"]`)
      if (found || Date.now() - start > MAX_WAIT_MS) resolve()
      else window.setTimeout(check, 16)
    }
    check()
  })
}

/**
 * Enlace a una nota: la foto de la tarjeta se transforma en la portada.
 * Sin soporte del navegador, o con movimiento reducido, navega normalmente.
 */
export function useNewsLink(news) {
  const navigate = useNavigate()
  const to = newsDetailPath(news)

  function onClick(event) {
    const modified = event.metaKey || event.ctrlKey || event.shiftKey || event.altKey
    const image = event.currentTarget.querySelector('[data-news-thumb]')
    if (
      event.defaultPrevented ||
      modified ||
      event.button !== 0 ||
      !image ||
      !document.startViewTransition ||
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    ) {
      return
    }
    event.preventDefault()
    image.style.viewTransitionName = 'news-cover'
    const root = document.documentElement
    const transition = document.startViewTransition(async () => {
      image.style.viewTransitionName = ''
      root.setAttribute('data-news-transition', String(news.id))
      navigate(to)
      await whenCoverIsReady(news.id)
    })
    transition.ready.catch(() => {})
    transition.finished.catch(() => {}).finally(() => root.removeAttribute('data-news-transition'))
  }

  return { to, onClick }
}
