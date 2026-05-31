import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import { Layout } from './components/Layout'
import { Compare } from './pages/Compare'
import { Dashboard } from './pages/Dashboard'
import { Fantasy } from './pages/Fantasy'
import { Live } from './pages/Live'
import { Predictions } from './pages/Predictions'
import { Trends } from './pages/Trends'

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route element={<Layout />}>
          <Route index element={<Dashboard />} />
          <Route path="live" element={<Live />} />
          <Route path="compare" element={<Compare />} />
          <Route path="trends" element={<Trends />} />
          <Route path="predict" element={<Predictions />} />
          <Route path="fantasy" element={<Fantasy />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Route>
      </Routes>
    </BrowserRouter>
  )
}
