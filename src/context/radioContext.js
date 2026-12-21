import { createContext, useContext } from 'react'

export const RadioContext = createContext(null)

export function useRadio() {
  const ctx = useContext(RadioContext)
  if (!ctx) {
    throw new Error('useRadio debe usarse dentro de RadioProvider')
  }
  return ctx
}
