import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

export default defineConfig({
  plugins: [react(), tailwindcss()],
  build: {
    sourcemap: false,
    outDir: 'dist',
    emptyOutDir: true,
    modulePreload: {
      resolveDependencies(filename, deps, { hostType }) {
        if (hostType !== 'html') return deps
        return deps.filter(
          (dep) =>
            !/AdminApp|adminRoutePreload|FdcAdmin|Admin[A-Z]|leaflet|jspdf|pdfjs|qrcode|html2canvas|purify|pdf\.worker|ReportWizard|InteractiveMap|StoryViewer/.test(
              dep,
            ),
        )
      },
    },
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (id.includes('node_modules/leaflet') || id.includes('react-leaflet')) return 'leaflet'
          if (id.includes('node_modules/pdfjs-dist')) return 'pdfjs'
          if (id.includes('node_modules/qrcode')) return 'qrcode'
          if (id.includes('node_modules/jspdf')) return 'jspdf'
          return undefined
        },
      },
    },
  },
})
