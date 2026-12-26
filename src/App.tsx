import { Route, Routes } from 'react-router-dom'
import { Layout } from './components/Layout'
import { RequireAuth } from './components/RequireAuth'
import { HomePage } from './pages/HomePage'
import { LoginPage } from './pages/LoginPage'
import { TemplatePage } from './pages/TemplatePage'
import { TripPage } from './pages/TripPage'

export default function App() {
  return (
    <Routes>
      <Route path="/login" element={<LoginPage />} />
      <Route
        element={
          <RequireAuth>
            <Layout />
          </RequireAuth>
        }
      >
        <Route index element={<HomePage />} />
        <Route path="templates/:id" element={<TemplatePage />} />
        <Route path="trips/:id" element={<TripPage />} />
      </Route>
    </Routes>
  )
}
