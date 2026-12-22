import { useState } from 'react'
import { NewsIcon } from '../news/NewsIcon.jsx'

export function CopyLinkOption({ url, label, detail }) {
  const [result, setResult] = useState('')

  async function copy() {
    try {
      await navigator.clipboard.writeText(url)
      setResult('Enlace copiado')
    } catch {
      setResult('No se pudo copiar el enlace')
    }
  }

  return (
    <button type="button" className="ev-option" onClick={copy}>
      <NewsIcon name="link" />
      <span>
        <b>{label}</b>
        <small role="status">{result || detail}</small>
      </span>
    </button>
  )
}
