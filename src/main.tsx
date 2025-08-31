import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.tsx'
// Register PWA service worker (vite-plugin-pwa)
// This will auto-update the SW and log lifecycle events.
// UI toast can be added later via callbacks below.
import { registerSW } from 'virtual:pwa-register'

registerSW({
  immediate: true,
  onOfflineReady() {
    // TODO: Replace with UI toast
    console.log('[PWA] App is ready to work offline')
  },
  onNeedRefresh() {
    // TODO: Show a toast with a refresh button that calls updateServiceWorker()
    console.log('[PWA] New content available; reload to update')
  },
})

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
