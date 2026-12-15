import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.tsx'
import { lazy, Suspense } from 'react'

// Dev-only: /track-preview runs a local race on any track theme (see TrackPreview.tsx).
const TrackPreview = import.meta.env.DEV ? lazy(() => import('./race/TrackPreview.tsx')) : null

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    {TrackPreview && window.location.pathname === '/track-preview'
      ? <Suspense fallback={null}><TrackPreview /></Suspense>
      : <App />}
  </StrictMode>,
)
