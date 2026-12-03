import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App.jsx'
import './index.css'
import { LanguageProvider } from './context/LanguageContext.jsx'
import { isAdminPath } from './lib/supabaseApi'

// The dashboard and the info card are separate lazy chunks (with their own
// styles), so portfolio visitors download neither.
const AdminApp = React.lazy(() => import('./admin/AdminApp.jsx'))
const InfoApp = React.lazy(() =>
  Promise.all([import('./info/InfoApp.jsx'), import('./info/info.css')]).then(([module]) => module),
)

// Vercel may serve the static index.html before applying an SPA rewrite.
// Select the independent info experience at runtime for its subdomain, while
// preserving the primary portfolio unchanged on every other hostname.
const isInfoSubdomain =
  window.location.hostname === 'info.abouminyar.ly' ||
  window.location.hostname.startsWith('info.');

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    {isInfoSubdomain ? (
      <React.Suspense fallback={null}>
        <InfoApp />
      </React.Suspense>
    ) : isAdminPath() ? (
      <React.Suspense fallback={null}>
        <AdminApp />
      </React.Suspense>
    ) : (
      <LanguageProvider>
        <App />
      </LanguageProvider>
    )}
  </React.StrictMode>,
)
