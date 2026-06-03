import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.tsx'
import { CricketDataProvider } from './context/CricketDataContext.tsx'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <CricketDataProvider>
      <App />
    </CricketDataProvider>
  </StrictMode>,
)
