import { useAuth } from '../context/AuthContext'
import { useNavigate, useLocation } from 'react-router-dom'
import { useState } from 'react'
import toast from 'react-hot-toast'

export default function Navbar() {
  const { user, signOut, isAdmin } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)

  const handleLogout = async () => {
    await signOut()
    toast.success('Sesión cerrada')
    navigate('/login')
  }

  const isActive = (path) => location.pathname === path

  const navItems = isAdmin ? [
    { path: '/calendar', icon: '📅', label: 'Calendario' },
    { path: '/admin/reservations', icon: '🗓️', label: 'Reservar Para' },
    { path: '/admin/passwords', icon: '🔑', label: 'Contraseñas' },
    { path: '/admin/all-reservations', icon: '📋', label: 'Todas las Reservas' },
  ] : []

  return (
    <nav className="bg-white shadow-sm border-b border-gray-200 sticky top-0 z-40">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          {/* Logo */}
          <div className="flex items-center space-x-3">
            <span className="text-2xl">🎾</span>
            <div>
              <h1 className="text-lg font-bold text-gray-800">
                Pista de Pádel
              </h1>
              {user && (
                <p className="text-xs text-gray-500 hidden sm:block">
                  {user.apartment_id} {isAdmin && '(Admin)'}
                </p>
              )}
            </div>
          </div>

          {/* Desktop Navigation */}
          <div className="hidden md:flex items-center space-x-2">
            {navItems.map((item) => (
              <button
                key={item.path}
                onClick={() => navigate(item.path)}
                className={`text-sm px-3 py-2 rounded-lg transition ${
                  isActive(item.path)
                    ? 'bg-green-100 text-green-700 font-semibold'
                    : 'text-gray-600 hover:text-green-600 hover:bg-gray-50'
                }`}
              >
                <span className="hidden lg:inline">{item.icon} </span>
                <span className="hidden xl:inline">{item.label}</span>
                <span className="xl:hidden">{item.icon}</span>
              </button>
            ))}
            
            <button
              onClick={handleLogout}
              className="text-sm bg-red-50 text-red-600 hover:bg-red-100 px-4 py-2 rounded-lg transition ml-2"
            >
              Salir
            </button>
          </div>

          {/* Mobile Menu Button */}
          {isAdmin && (
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="md:hidden p-2 rounded-lg hover:bg-gray-100 transition"
            >
              <svg className="w-6 h-6 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                {mobileMenuOpen ? (
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                ) : (
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
                )}
              </svg>
            </button>
          )}
        </div>

        {/* Mobile Menu */}
        {mobileMenuOpen && isAdmin && (
          <div className="md:hidden py-4 border-t border-gray-200">
            <div className="space-y-2">
              {navItems.map((item) => (
                <button
                  key={item.path}
                  onClick={() => {
                    navigate(item.path)
                    setMobileMenuOpen(false)
                  }}
                  className={`w-full text-left px-4 py-3 rounded-lg transition ${
                    isActive(item.path)
                      ? 'bg-green-100 text-green-700 font-semibold'
                      : 'text-gray-600 hover:bg-gray-50'
                  }`}
                >
                  {item.icon} {item.label}
                </button>
              ))}
              <button
                onClick={handleLogout}
                className="w-full text-left px-4 py-3 bg-red-50 text-red-600 hover:bg-red-100 rounded-lg transition"
              >
                🚪 Cerrar Sesión
              </button>
            </div>
          </div>
        )}
      </div>
    </nav>
  )
}
