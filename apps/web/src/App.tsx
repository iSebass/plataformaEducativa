import { Navigate, Route, Routes } from 'react-router-dom'
import Layout from './components/Layout'
import { Loading } from './components/States'
import { useAuth } from './lib/auth'
import CoursePage from './pages/CoursePage'
import CoursesPage from './pages/CoursesPage'
import GuidePage from './pages/GuidePage'
import LoginPage from './pages/LoginPage'
import StudySummaryPage from './pages/StudySummaryPage'

export default function App() {
  const { user, loading } = useAuth()
  if (loading) return <Loading />

  return (
    <Routes>
      <Route path="/ingresar" element={<LoginPage />} />
      {user ? (
        <Route element={<Layout />}>
          <Route index element={<CoursesPage />} />
          <Route path="cursos/:slug" element={<CoursePage />} />
          <Route path="cursos/:slug/seguimiento" element={<StudySummaryPage />} />
          <Route path="cursos/:slug/:resource" element={<GuidePage />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Route>
      ) : (
        <Route path="*" element={<Navigate to="/ingresar" replace />} />
      )}
    </Routes>
  )
}
