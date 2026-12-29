export const loadReportWizard = () => import('./ReportWizard.jsx')

/** Se llama cuando parece que van a reportar: así la ventana abre al instante. */
export const preloadReportWizard = () => {
  loadReportWizard().catch(() => {})
}
