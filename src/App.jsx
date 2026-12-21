import { BrowserRouter } from 'react-router-dom'
import { AuthProvider } from './context/AuthContext.jsx'
import { FdcPublicProvider } from './context/FdcPublicProvider.jsx'
import { RadioProvider } from './context/RadioProvider.jsx'
import { UiOverlayProvider } from './context/UiOverlayProvider.jsx'
import { AppRouter } from './routes/AppRouter.jsx'

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <FdcPublicProvider>
          <RadioProvider>
            <UiOverlayProvider>
              <AppRouter />
            </UiOverlayProvider>
          </RadioProvider>
        </FdcPublicProvider>
      </AuthProvider>
    </BrowserRouter>
  )
}
