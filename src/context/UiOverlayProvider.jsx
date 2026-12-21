import { useMemo, useState } from 'react'
import { UiOverlayContext } from './uiOverlayContext.js'

export function UiOverlayProvider({ children }) {
  const [menuOpen, setMenuOpen] = useState(false)
  const [searchOpen, setSearchOpen] = useState(false)
  const value = useMemo(
    () => ({ menuOpen, searchOpen, setMenuOpen, setSearchOpen }),
    [menuOpen, searchOpen],
  )
  return <UiOverlayContext.Provider value={value}>{children}</UiOverlayContext.Provider>
}
