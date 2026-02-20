import { useState, useEffect } from 'react'
import { useAuth } from '../context/AuthContext'
import { supabase } from '../lib/supabase'
import {
  getCurrentWeekDates,
  formatDate,
  TIME_SLOTS,
  createDateTime,
  toISOString,
  getWeekStartDate
} from '../lib/dateUtils'
import { addWeeks, subWeeks } from 'date-fns'
import TimeSlot from '../components/TimeSlot'
import toast from 'react-hot-toast'

export default function AdminReservationsPage() {
  const { user } = useAuth()
  const [selectedApartment, setSelectedApartment] = useState('')
  const [apartments, setApartments] = useState([])
  const [currentWeekOffset, setCurrentWeekOffset] = useState(0)
  const [reservations, setReservations] = useState([])
  const [selectedSlot, setSelectedSlot] = useState(null)
  const [bookingLoading, setBookingLoading] = useState(false)
  const [searchTerm, setSearchTerm] = useState('')

  // Calculate week dates based on offset
  const getWeekDates = () => {
    const baseDate = new Date()
    let targetDate
    
    if (currentWeekOffset === 0) {
      targetDate = baseDate
    } else if (currentWeekOffset > 0) {
      targetDate = addWeeks(baseDate, currentWeekOffset)
    } else {
      targetDate = subWeeks(baseDate, Math.abs(currentWeekOffset))
    }
    
    // Get Monday of the target week
    const monday = new Date(targetDate)
    const day = monday.getDay()
    const diff = day === 0 ? -6 : 1 - day // Adjust to Monday
    monday.setDate(monday.getDate() + diff)
    monday.setHours(0, 0, 0, 0)
    
    // Generate 7 days from Monday
    return Array.from({ length: 7 }, (_, i) => {
      const date = new Date(monday)
      date.setDate(monday.getDate() + i)
      return date
    })
  }

  const weekDates = getWeekDates()

  // Fetch apartments
  useEffect(() => {
    const fetchApartments = async () => {
      const { data } = await supabase
        .from('apartments')
        .select('apartment_id')
        .eq('role', 'neighbor')
        .order('apartment_id')
      
      setApartments(data || [])
    }
    fetchApartments()
  }, [])

  // Fetch reservations for current week
  useEffect(() => {
    const fetchReservations = async () => {
      if (weekDates.length === 0) return
      
      const weekStart = getWeekStartDate(weekDates[0])
      const { data } = await supabase
        .from('reservations')
        .select('*')
        .eq('week_start_date', weekStart)

      setReservations(data || [])
    }
    
    fetchReservations()
  }, [currentWeekOffset, weekDates])

  const getReservationForSlot = (date, timeSlot) => {
    const slotStart = createDateTime(date, timeSlot)
    return reservations.find((res) => {
      const resStart = new Date(res.start_time)
      return resStart.getTime() === slotStart.getTime()
    })
  }

  const handleSlotSelect = (date, timeSlot) => {
    if (!selectedApartment) {
      toast.error('Selecciona un apartamento primero')
      return
    }
    setSelectedSlot({ date, timeSlot })
  }

  const handleConfirmBooking = async () => {
    if (!selectedSlot || !selectedApartment) return

    setBookingLoading(true)

    try {
      const { date, timeSlot } = selectedSlot
      const startTime = createDateTime(date, timeSlot)
      const endTime = new Date(startTime.getTime() + 60 * 60 * 1000)
      const weekStart = getWeekStartDate(date)

      // Check if apartment already has active reservation
      const now = new Date()
      const hasActive = reservations.some(
        res => res.apartment_id === selectedApartment && new Date(res.end_time) > now
      )

      if (hasActive) {
        toast.error(`${selectedApartment} ya tiene una reserva activa`)
        setSelectedSlot(null)
        setBookingLoading(false)
        return
      }

      const { error } = await supabase.from('reservations').insert({
        apartment_id: selectedApartment,
        start_time: toISOString(startTime),
        end_time: toISOString(endTime),
        week_start_date: weekStart
      })

      if (error) {
        if (error.code === '23505') {
          toast.error('Este horario ya no está disponible')
        } else {
          throw error
        }
      } else {
        toast.success(`¡Reserva confirmada para ${selectedApartment}!`)
        setSelectedSlot(null)
        // Refresh reservations
        const { data } = await supabase
          .from('reservations')
          .select('*')
          .eq('week_start_date', weekStart)
        setReservations(data || [])
      }
    } catch (error) {
      console.error('Error creating reservation:', error)
      toast.error('Error al crear la reserva')
    } finally {
      setBookingLoading(false)
    }
  }

  const filteredApartments = apartments.filter(apt =>
    apt.apartment_id.toLowerCase().includes(searchTerm.toLowerCase())
  )

  const isCurrentWeek = currentWeekOffset === 0

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto py-8 px-4">
        {/* Header */}
        <div className="bg-white rounded-lg shadow-md p-6 mb-6">
          <h2 className="text-2xl font-bold text-gray-800 mb-4">
            🗓️ Reservar Para Cualquier Apartamento
          </h2>

          {/* Apartment Selector */}
          <div className="space-y-3">
            <label className="block text-sm font-medium text-gray-700">
              Seleccionar Apartamento:
            </label>
            <input
              type="text"
              placeholder="Buscar apartamento..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent outline-none"
            />
            <select
              value={selectedApartment}
              onChange={(e) => setSelectedApartment(e.target.value)}
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent outline-none"
            >
              <option value="">-- Selecciona un apartamento --</option>
              {filteredApartments.map((apt) => (
                <option key={apt.apartment_id} value={apt.apartment_id}>
                  {apt.apartment_id}
                </option>
              ))}
            </select>
            {selectedApartment && (
              <p className="text-sm text-green-600 font-medium">
                ✓ Seleccionado: {selectedApartment}
              </p>
            )}
          </div>

          {/* Week Navigation */}
          <div className="mt-6 flex items-center justify-between">
            <button
              onClick={() => setCurrentWeekOffset(currentWeekOffset - 1)}
              className="bg-gray-200 hover:bg-gray-300 text-gray-700 px-4 py-2 rounded-lg transition"
            >
              ← Semana Anterior
            </button>
            <span className="text-gray-700 font-semibold">
              {isCurrentWeek ? '🟢 Semana Actual' : `Semana: ${formatDate(weekDates[0], 'd MMM')} - ${formatDate(weekDates[6], 'd MMM')}`}
            </span>
            <button
              onClick={() => setCurrentWeekOffset(currentWeekOffset + 1)}
              className="bg-gray-200 hover:bg-gray-300 text-gray-700 px-4 py-2 rounded-lg transition"
            >
              Semana Siguiente →
            </button>
          </div>
        </div>

        {/* Calendar Grid */}
        <div className="bg-white rounded-lg shadow-md overflow-x-auto">
          <div className="min-w-[1000px]">
            <div className="grid grid-cols-8 gap-0 border-b-2 border-gray-200">
              <div className="p-4 font-bold text-gray-700 bg-gray-50">Hora</div>
              {weekDates.map((date) => (
                <div key={date.toISOString()} className="p-4 text-center font-bold text-gray-700 bg-gray-50">
                  <div className="text-sm">{formatDate(date, 'EEEE')}</div>
                  <div className="text-lg">{formatDate(date, 'd MMM')}</div>
                </div>
              ))}
            </div>

            {TIME_SLOTS.map((timeSlot) => (
              <div key={timeSlot} className="grid grid-cols-8 gap-0 border-b border-gray-100">
                <div className="p-4 font-semibold text-gray-700 bg-gray-50 flex items-center justify-center">
                  {timeSlot}
                </div>
                {weekDates.map((date) => {
                  const reservation = getReservationForSlot(date, timeSlot)
                  return (
                    <div key={`${date.toISOString()}-${timeSlot}`} className="p-2">
                      <TimeSlot
                        date={date}
                        timeSlot={timeSlot}
                        reservation={reservation}
                        onBook={handleSlotSelect}
                        disabled={!selectedApartment}
                      />
                    </div>
                  )
                })}
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Booking Confirmation Modal */}
      {selectedSlot && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-xl shadow-2xl max-w-md w-full p-8">
            <h3 className="text-2xl font-bold text-gray-800 mb-4">Confirmar Reserva</h3>
            <p className="text-gray-600 mb-2">Reservar para:</p>
            <p className="text-lg font-bold text-green-700 mb-4">{selectedApartment}</p>
            <div className="bg-green-50 border-2 border-green-300 rounded-lg p-4 mb-6">
              <p className="font-bold text-green-900">{formatDate(selectedSlot.date, 'EEEE d MMM')}</p>
              <p className="text-lg font-bold text-green-700">{selectedSlot.timeSlot}</p>
            </div>
            <div className="flex space-x-3">
              <button
                onClick={() => setSelectedSlot(null)}
                disabled={bookingLoading}
                className="flex-1 bg-gray-200 hover:bg-gray-300 text-gray-800 font-semibold py-3 rounded-lg transition"
              >
                Cancelar
              </button>
              <button
                onClick={handleConfirmBooking}
                disabled={bookingLoading}
                className="flex-1 bg-green-600 hover:bg-green-700 text-white font-semibold py-3 rounded-lg transition disabled:opacity-50"
              >
                {bookingLoading ? 'Reservando...' : 'Confirmar'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
