import { useState, useEffect } from 'react'
import { supabase } from '../lib/supabase'
import toast from 'react-hot-toast'

export default function AdminPasswordsPage() {
  const [apartments, setApartments] = useState([])
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState('')
  const [resettingId, setResettingId] = useState(null)

  useEffect(() => {
    fetchApartments()
  }, [])

  const fetchApartments = async () => {
    setLoading(true)
    try {
      const { data, error } = await supabase
        .from('apartments')
        .select('id, apartment_id, password, role, created_at')
        .eq('role', 'neighbor')
        .order('apartment_id')

      if (error) throw error
      setApartments(data || [])
    } catch (error) {
      console.error('Error fetching apartments:', error)
      toast.error('Error al cargar apartamentos')
    } finally {
      setLoading(false)
    }
  }

  const handleCopyPassword = (apartmentId, password) => {
    navigator.clipboard.writeText(password)
    toast.success(`Contraseña de ${apartmentId} copiada`)
  }

  const generateRandomPassword = () => {
    const length = 8
    const charset = 'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789'
    let password = ''
    for (let i = 0; i < length; i++) {
      password += charset.charAt(Math.floor(Math.random() * charset.length))
    }
    return password
  }

  const handleResetPassword = async (apartmentId, id) => {
    const confirmed = window.confirm(
      `¿Estás seguro de resetear la contraseña de ${apartmentId}?`
    )
    
    if (!confirmed) return

    setResettingId(id)

    try {
      const newPassword = generateRandomPassword()

      console.log('Resetting password for:', apartmentId, 'New password:', newPassword)

      const { data, error } = await supabase
        .from('apartments')
        .update({ password: newPassword })
        .eq('id', id)
        .select()

      console.log('Update result:', { data, error })

      if (error) throw error

      // Update local state
      setApartments(apartments.map(apt => 
        apt.id === id ? { ...apt, password: newPassword } : apt
      ))

      toast.success(
        `Nueva contraseña para ${apartmentId}: ${newPassword}`,
        { duration: 8000 }
      )

      // Auto copy to clipboard
      navigator.clipboard.writeText(newPassword)
    } catch (error) {
      console.error('Error resetting password:', error)
      toast.error('Error al resetear contraseña')
    } finally {
      setResettingId(null)
    }
  }

  const filteredApartments = apartments.filter(apt =>
    apt.apartment_id.toLowerCase().includes(searchTerm.toLowerCase())
  )

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-green-600"></div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto py-8 px-4">
        {/* Header */}
        <div className="bg-white rounded-lg shadow-md p-6 mb-6">
          <h2 className="text-2xl font-bold text-gray-800 mb-4">
            🔑 Gestión de Contraseñas
          </h2>
          <p className="text-gray-600 mb-4">
            Administra las contraseñas de los {apartments.length} apartamentos
          </p>

          {/* Search */}
          <input
            type="text"
            placeholder="Buscar apartamento..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent outline-none"
          />
        </div>

        {/* Apartments Table */}
        <div className="bg-white rounded-lg shadow-md overflow-hidden">
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Apartamento
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Contraseña
                  </th>
                  <th className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Acciones
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {filteredApartments.length === 0 ? (
                  <tr>
                    <td colSpan="3" className="px-6 py-8 text-center text-gray-500">
                      No se encontraron apartamentos
                    </td>
                  </tr>
                ) : (
                  filteredApartments.map((apt) => (
                    <tr key={apt.id} className="hover:bg-gray-50 transition">
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm font-semibold text-gray-800">
                          {apt.apartment_id}
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="flex items-center space-x-2">
                          <code className="text-sm bg-gray-100 px-3 py-1 rounded font-mono text-gray-700">
                            {apt.password}
                          </code>
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-center">
                        <div className="flex items-center justify-center space-x-2">
                          <button
                            onClick={() => handleCopyPassword(apt.apartment_id, apt.password)}
                            className="bg-blue-50 hover:bg-blue-100 text-blue-700 px-4 py-2 rounded-lg text-sm font-medium transition"
                          >
                            📋 Copiar
                          </button>
                          <button
                            onClick={() => handleResetPassword(apt.apartment_id, apt.id)}
                            disabled={resettingId === apt.id}
                            className="bg-orange-50 hover:bg-orange-100 text-orange-700 px-4 py-2 rounded-lg text-sm font-medium transition disabled:opacity-50"
                          >
                            {resettingId === apt.id ? '⏳ Reseteando...' : '🔄 Resetear'}
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Stats */}
        <div className="mt-6 bg-blue-50 border border-blue-200 rounded-lg p-4">
          <p className="text-sm text-blue-800">
            📊 Total de apartamentos: <strong>{apartments.length}</strong> | 
            Mostrando: <strong>{filteredApartments.length}</strong>
          </p>
        </div>
      </div>
    </div>
  )
}
