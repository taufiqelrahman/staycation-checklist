import { Route, Routes } from 'react-router-dom'
import { Layout } from './components/Layout'
import { ChecklistPage } from './pages/ChecklistPage'
import { HomePage } from './pages/HomePage'
import { TripPage } from './pages/TripPage'

export default function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route index element={<HomePage />} />
        <Route path="c/:code" element={<ChecklistPage />} />
        <Route path="t/:id" element={<TripPage />} />
      </Route>
    </Routes>
  )
}
