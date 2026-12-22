const key = (name) => `trancas.home.${name}.v1`

/** Lo último que se vio en este dispositivo: la portada sale bien desde el primer instante. */
export function readHomeCache(name) {
  try {
    const content = JSON.parse(window.localStorage.getItem(key(name)))
    return content && typeof content === 'object' ? content : null
  } catch {
    return null
  }
}

export function writeHomeCache(name, content) {
  try {
    window.localStorage.setItem(key(name), JSON.stringify(content))
  } catch {
    // Sin espacio o navegación privada: la próxima visita espera al servidor.
  }
}
