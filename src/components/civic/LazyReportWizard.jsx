import { lazy, Suspense } from 'react'
import { loadReportWizard } from './loadReportWizard.js'

const ReportWizard = lazy(() => loadReportWizard().then((m) => ({ default: m.ReportWizard })))

export function LazyReportWizard({ dialog, ...props }) {
  return dialog.isOpen ? (
    <Suspense fallback={null}>
      <ReportWizard category={dialog.category} onClose={dialog.close} {...props} />
    </Suspense>
  ) : null
}
