import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import toast from 'react-hot-toast'

export default function Login() {
  const [apartmentId, setApartmentId] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const { signIn } = useAuth()
  const navigate = useNavigate()

  const handleSubmit = async (e) => {
    e.preventDefault()
    
    if (!apartmentId.trim() || !password.trim()) {
      toast.error('Por favor completa todos los campos')
      return
    }

    setLoading(true)

    const { user, error } = await signIn(apartmentId.trim(), password)

    setLoading(false)

    if (error) {
      toast.error(error)
      return
    }

    toast.success('¡Bienvenido!')
    
    // Redirect based on role
    if (user.role === 'admin') {
      navigate('/admin/reservations')
    } else {
      navigate('/calendar')
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 to-green-100 flex items-center justify-center p-4">
      <div className="bg-white rounded-xl shadow-xl p-6 sm:p-8 w-full max-w-md">
        <div className="text-center mb-6 sm:mb-8">
          <div className="text-4xl sm:text-5xl mb-3 sm:mb-4">🎾</div>
          <h1 className="text-2xl sm:text-3xl font-bold text-gray-800 mb-2">
            Reserva Pista de Pádel
          </h1>
          <p className="text-sm sm:text-base text-gray-600">
            Inicia sesión con tu apartamento
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4 sm:space-y-6">
          <div>
            <label htmlFor="apartmentId" className="block text-sm font-medium text-gray-700 mb-2">
              Apartamento
            </label>
            <input
              id="apartmentId"
              type="text"
              value={apartmentId}
              onChange={(e) => setApartmentId(e.target.value)}
              placeholder="Esc F 5D"
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent outline-none transition text-base"
              disabled={loading}
              autoComplete="username"
            />
            <p className="mt-1 text-xs text-gray-500">
              Ejemplo: Esc A 1A, Esc H 7H, o "admin"
            </p>
          </div>

          <div>
            <label htmlFor="password" className="block text-sm font-medium text-gray-700 mb-2">
              Contraseña
            </label>
            <input
              id="password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent outline-none transition text-base"
              disabled={loading}
              autoComplete="current-password"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-green-600 hover:bg-green-700 text-white font-semibold py-3 rounded-lg transition disabled:opacity-50 disabled:cursor-not-allowed text-base"
          >
            {loading ? 'Iniciando sesión...' : 'Iniciar Sesión'}
          </button>
        </form>

        <div className="mt-4 sm:mt-6 text-center text-xs sm:text-sm text-gray-500">
          <p>¿Olvidaste tu contraseña?</p>
          <p>Contacta al administrador de la comunidad</p>
        </div>
      </div>
    </div>
  )
}
