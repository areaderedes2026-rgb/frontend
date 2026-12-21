import { createContext, useContext } from 'react'

export const UiOverlayContext = createContext({
  menuOpen: false,
  searchOpen: false,
  setMenuOpen: () => {},
  setSearchOpen: () => {},
})

export function useUiOverlay() {
  return useContext(UiOverlayContext)
}
