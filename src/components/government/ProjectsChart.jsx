import { useState } from 'react'
import { motion as Motion, useReducedMotion } from 'motion/react'
import { Download, FileText } from 'lucide-react'
import { downloadPdf } from '../../utils/downloadPdf.js'
import { DocumentPreviewDialog } from '../news/NewsDocumentViewer.jsx'

const EASE = [0.22, 1, 0.36, 1]

/** Total de proyectos y una barra por año, más el documento con el detalle. */
export function ProjectsChart({ projects }) {
  const { years, total, fileUrl, title } = projects
  const still = useReducedMotion()
  const [open, setOpen] = useState(false)
  const [note, setNote] = useState('')
  const top = Math.max(...years.map((item) => item.count))

  async function download() {
    setNote('Descargando…')
    try {
      await downloadPdf(fileUrl, title)
      setNote('')
    } catch {
      setNote('No se pudo descargar. Probá con «Ver los proyectos».')
    }
  }

  return (
    <div className="nt-c go-projects">
      {years.length ? (
        <>
          <p className="go-total">
            <b>{total.toLocaleString('es-AR')}</b> {total === 1 ? 'proyecto' : 'proyectos'} {years.length > 1 ? `entre ${years[0].year} y ${years.at(-1).year}` : `en ${years[0].year}`}
          </p>
          <dl className="go-bars">
            {years.map((item, i) => (
              <div key={item.id || item.year}>
                <dt>{item.year}</dt>
                <dd>
                  <Motion.span
                    aria-hidden="true"
                    style={{ width: `${(item.count / top) * 100}%`, originX: 0 }}
                    initial={still ? false : { scaleX: 0 }}
                    whileInView={{ scaleX: 1 }}
                    viewport={{ once: true, amount: 0.6 }}
                    transition={{ duration: 0.9, delay: i * 0.12, ease: EASE }}
                  />
                  <b>{item.count.toLocaleString('es-AR')}</b>
                </dd>
              </div>
            ))}
          </dl>
        </>
      ) : null}
      {fileUrl ? (
        <div className="go-acts">
          <button type="button" className="nt-btn nt-btn--ink" onClick={() => setOpen(true)}>
            <FileText size={18} aria-hidden="true" /> Ver los proyectos
          </button>
          <button type="button" className="nt-btn ob-btn--line" onClick={download}>
            <Download size={18} aria-hidden="true" /> Descargar PDF
          </button>
          <p role="status">{note}</p>
        </div>
      ) : null}
      {open ? <DocumentPreviewDialog file={{ url: fileUrl, label: title }} onClose={() => setOpen(false)} /> : null}
    </div>
  )
}
