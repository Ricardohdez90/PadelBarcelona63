import { useState, useEffect } from 'react'
import { supabase } from '../lib/supabase'
import { formatDate } from '../lib/dateUtils'
import { parseISO } from 'date-fns'
import toast from 'react-hot-toast'

export default function AdminAllReservationsPage() {
  const [reservations, setReservations] = useState([])
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState('')
  const [filterWeek, setFilterWeek] = useState('all')
  const [deletingId, setDeletingId] = useState(null)

  useEffect(() => {
    fetchAllReservations()
  }, [])

  const fetchAllReservations = async () => {
    setLoading(true)
    try {
      const { data, error } = await supabase
        .from('reservations')
        .select('*')
        .order('start_time', { ascending: true })

      if (error) throw error
      setReservations(data || [])
    } catch (error) {
      console.error('Error fetching reservations:', error)
      toast.error('Error al cargar reservas')
    } finally {
      setLoading(false)
    }
  }

  const handleDeleteReservation = async (id, apartmentId, startTime) => {
    const confirmed = window.confirm(
      `¿Estás seguro de eliminar la reserva de ${apartmentId} para ${formatDate(parseISO(startTime), 'EEEE d MMM HH:mm')}?`
    )

    if (!confirmed) return

    setDeletingId(id)

    try {
      const { error } = await supabase
        .from('reservations')
        .delete()
        .eq('id', id)

      if (error) throw error

      setReservations(reservations.filter(res => res.id !== id))
      toast.success('Reserva eliminada')
    } catch (error) {
      console.error('Error deleting reservation:', error)
      toast.error('Error al eliminar reserva')
    } finally {
      setDeletingId(null)
    }
  }

  const filteredReservations = reservations.filter(res => {
    const matchesSearch = res.apartment_id.toLowerCase().includes(searchTerm.toLowerCase())
    
    if (filterWeek === 'all') return matchesSearch

    const now = new Date()
    const resEnd = new Date(res.end_time)
    
    if (filterWeek === 'active') {
      return matchesSearch && resEnd > now
    } else if (filterWeek === 'past') {
      return matchesSearch && resEnd <= now
    }
    
    return matchesSearch
  })

  const activeCount = reservations.filter(res => new Date(res.end_time) > new Date()).length
  const pastCount = reservations.filter(res => new Date(res.end_time) <= new Date()).length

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
            📋 Todas las Reservas
          </h2>
          <p className="text-gray-600 mb-4">
            Gestiona todas las reservas del sistema
          </p>

          {/* Filters */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Buscar apartamento:
              </label>
              <input
                type="text"
                placeholder="Esc A 1A, admin..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent outline-none"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Filtrar por estado:
              </label>
              <select
                value={filterWeek}
                onChange={(e) => setFilterWeek(e.target.value)}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent outline-none"
              >
                <option value="all">Todas ({reservations.length})</option>
                <option value="active">Activas ({activeCount})</option>
                <option value="past">Pasadas ({pastCount})</option>
              </select>
            </div>
          </div>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
            <div className="text-2xl font-bold text-blue-800">{reservations.length}</div>
            <div className="text-sm text-blue-600">Total Reservas</div>
          </div>
          <div className="bg-green-50 border border-green-200 rounded-lg p-4">
            <div className="text-2xl font-bold text-green-800">{activeCount}</div>
            <div className="text-sm text-green-600">Reservas Activas</div>
          </div>
          <div className="bg-gray-50 border border-gray-200 rounded-lg p-4">
            <div className="text-2xl font-bold text-gray-800">{pastCount}</div>
            <div className="text-sm text-gray-600">Reservas Pasadas</div>
          </div>
        </div>

        {/* Reservations Table */}
        <div className="bg-white rounded-lg shadow-md overflow-hidden">
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Apartamento
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Fecha y Hora
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Estado
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Semana
                  </th>
                  <th className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Acciones
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {filteredReservations.length === 0 ? (
                  <tr>
                    <td colSpan="5" className="px-6 py-8 text-center text-gray-500">
                      No se encontraron reservas
                    </td>
                  </tr>
                ) : (
                  filteredReservations.map((res) => {
                    const startTime = parseISO(res.start_time)
                    const endTime = parseISO(res.end_time)
                    const isActive = endTime > new Date()

                    return (
                      <tr key={res.id} className="hover:bg-gray-50 transition">
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="text-sm font-semibold text-gray-800">
                            {res.apartment_id}
                          </div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="text-sm text-gray-800">
                            {formatDate(startTime, 'EEEE d MMM')}
                          </div>
                          <div className="text-sm font-semibold text-gray-600">
                            {formatDate(startTime, 'HH:mm')} - {formatDate(endTime, 'HH:mm')}
                          </div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          {isActive ? (
                            <span className="px-3 py-1 inline-flex text-xs leading-5 font-semibold rounded-full bg-green-100 text-green-800">
                              Activa
                            </span>
                          ) : (
                            <span className="px-3 py-1 inline-flex text-xs leading-5 font-semibold rounded-full bg-gray-100 text-gray-800">
                              Pasada
                            </span>
                          )}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                          {res.week_start_date}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-center">
                          <button
                            onClick={() => handleDeleteReservation(res.id, res.apartment_id, res.start_time)}
                            disabled={deletingId === res.id}
                            className="bg-red-50 hover:bg-red-100 text-red-700 px-4 py-2 rounded-lg text-sm font-medium transition disabled:opacity-50"
                          >
                            {deletingId === res.id ? '⏳ Eliminando...' : '🗑️ Eliminar'}
                          </button>
                        </td>
                      </tr>
                    )
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Results count */}
        <div className="mt-4 text-center text-sm text-gray-500">
          Mostrando {filteredReservations.length} de {reservations.length} reservas
        </div>
      </div>
    </div>
  )
}
