import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { Toaster } from 'react-hot-toast'
import { AuthProvider } from './context/AuthContext'
import { ProtectedRoute } from './components/ProtectedRoute'
import Navbar from './components/Navbar'
import Login from './pages/Login'
import CalendarPage from './pages/CalendarPage'
import AdminDashboard from './pages/AdminDashboard'
import AdminReservationsPage from './pages/AdminReservationsPage'
import AdminPasswordsPage from './pages/AdminPasswordsPage'
import AdminAllReservationsPage from './pages/AdminAllReservationsPage'

function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Routes>
          <Route path="/login" element={<Login />} />
          
          <Route
            path="/calendar"
            element={
              <ProtectedRoute>
                <Navbar />
                <CalendarPage />
              </ProtectedRoute>
            }
          />
          
          <Route
            path="/admin"
            element={
              <ProtectedRoute>
                <Navbar />
                <AdminDashboard />
              </ProtectedRoute>
            }
          />
          
          <Route
            path="/admin/reservations"
            element={
              <ProtectedRoute>
                <Navbar />
                <AdminReservationsPage />
              </ProtectedRoute>
            }
          />
          
          <Route
            path="/admin/passwords"
            element={
              <ProtectedRoute>
                <Navbar />
                <AdminPasswordsPage />
              </ProtectedRoute>
            }
          />
          
          <Route
            path="/admin/all-reservations"
            element={
              <ProtectedRoute>
                <Navbar />
                <AdminAllReservationsPage />
              </ProtectedRoute>
            }
          />
          
          <Route path="/" element={<Navigate to="/login" replace />} />
        </Routes>
        
        <Toaster position="top-right" />
      </AuthProvider>
    </BrowserRouter>
  )
}

export default App
