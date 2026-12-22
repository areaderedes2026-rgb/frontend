import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

export default defineConfig({
  plugins: [react(), tailwindcss()],
  build: {
    sourcemap: false,
    outDir: 'dist',
    // Dirección nueva: en /assets/ quedaron copias malas guardadas por un año en algunos navegadores.
    assetsDir: 'assets/v2',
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
        // La base compartida va primero: si no, React y el cargador de módulos quedan dentro de
        // leaflet y jspdf, y todas las páginas descargan el mapa y el generador de PDF.
        codeSplitting: {
          groups: [
            {
              name: 'base',
              test: /node_modules[\\/](react|react-dom|scheduler)[\\/]|vite[\\/]preload-helper|rolldown[\\/]runtime|commonjsHelpers/,
              priority: 20,
            },
            { name: 'leaflet', test: /node_modules[\\/](leaflet|react-leaflet|@react-leaflet)/, priority: 10 },
            { name: 'pdfjs', test: /node_modules[\\/]pdfjs-dist/, priority: 10 },
            { name: 'qrcode', test: /node_modules[\\/]qrcode/, priority: 10 },
            { name: 'jspdf', test: /node_modules[\\/]jspdf/, priority: 10 },
          ],
        },
      },
    },
  },
})
