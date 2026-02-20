import { useState, useEffect } from 'react'
import { useAuth } from '../context/AuthContext'
import { useReservations } from '../hooks/useReservations'
import { supabase } from '../lib/supabase'
import {
  getCurrentWeekDates,
  formatDate,
  TIME_SLOTS,
  createDateTime,
  toISOString,
  getWeekStartDate
} from '../lib/dateUtils'
import { parseISO } from 'date-fns'
import TimeSlot from '../components/TimeSlot'
import toast from 'react-hot-toast'

export default function CalendarPage() {
  const { user } = useAuth()
  const { reservations, loading, refetch } = useReservations()
  const [activeReservation, setActiveReservation] = useState(null)
  const [selectedSlot, setSelectedSlot] = useState(null)
  const [bookingLoading, setBookingLoading] = useState(false)

  const weekDates = getCurrentWeekDates()

  useEffect(() => {
    const checkActiveReservation = () => {
      const now = new Date()
      const active = reservations.find(
        (res) =>
          res.apartment_id === user.apartment_id &&
          new Date(res.end_time) > now
      )
      setActiveReservation(active)
    }

    checkActiveReservation()
  }, [reservations, user])

  const getReservationForSlot = (date, timeSlot) => {
    const slotStart = createDateTime(date, timeSlot)
    return reservations.find((res) => {
      const resStart = new Date(res.start_time)
      return resStart.getTime() === slotStart.getTime()
    })
  }

  const handleSlotSelect = (date, timeSlot) => {
    // Allow selection even with active reservation, validation happens on confirm
    setSelectedSlot({ date, timeSlot })
  }

  const handleConfirmBooking = async () => {
    if (!selectedSlot) return
    
    // Check if user has active reservation
    if (activeReservation) {
      toast.error('Ya tienes una reserva activa. Debes cancelarla primero.')
      setSelectedSlot(null)
      return
    }

    setBookingLoading(true)

    try {
      const { date, timeSlot } = selectedSlot
      const startTime = createDateTime(date, timeSlot)
      const endTime = new Date(startTime.getTime() + 60 * 60 * 1000)
      const weekStart = getWeekStartDate(date)

      const { error } = await supabase.from('reservations').insert({
        apartment_id: user.apartment_id,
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
        toast.success('¡Reserva confirmada!')
        setSelectedSlot(null)
        refetch()
      }
    } catch (error) {
      console.error('Error creating reservation:', error)
      toast.error('Error al crear la reserva')
    } finally {
      setBookingLoading(false)
    }
  }

  const handleCancelReservation = async () => {
    if (!activeReservation) return

    const confirmed = window.confirm('¿Estás seguro de que quieres cancelar tu reserva?')
    if (!confirmed) return

    try {
      const { error } = await supabase.from('reservations').delete().eq('id', activeReservation.id)
      if (error) throw error
      toast.success('Reserva cancelada')
      refetch()
    } catch (error) {
      console.error('Error canceling reservation:', error)
      toast.error('Error al cancelar la reserva')
    }
  }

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
        {activeReservation && (
          <div className="bg-blue-50 border-2 border-blue-300 rounded-lg p-6 mb-6">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-lg font-bold text-blue-900 mb-2">
                  📅 Tu Reserva Activa
                </h3>
                <p className="text-blue-700">
                  <strong>
                    {formatDate(parseISO(activeReservation.start_time), 'EEEE d MMM')}
                  </strong>{' '}
                  a las{' '}
                  <strong>
                    {formatDate(parseISO(activeReservation.start_time), 'HH:mm')}
                  </strong>
                </p>
                <p className="text-sm text-blue-600 mt-1">
                  Podrás reservar de nuevo después de las {formatDate(parseISO(activeReservation.end_time), 'HH:mm')}
                </p>
              </div>
              <button
                onClick={handleCancelReservation}
                className="bg-red-500 hover:bg-red-600 text-white px-6 py-2 rounded-lg transition"
              >
                Cancelar Reserva
              </button>
            </div>
          </div>
        )}

        <div className="bg-white rounded-lg shadow-md p-6 mb-6">
          <h2 className="text-2xl font-bold text-gray-800 mb-2">�� Reserva de Pista - Semana Actual</h2>
          <p className="text-gray-600">Selecciona un horario disponible para reservar tu hora</p>
        </div>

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
                <div className="p-4 font-semibold text-gray-700 bg-gray-50 flex items-center justify-center">{timeSlot}</div>
                {weekDates.map((date) => {
                  const reservation = getReservationForSlot(date, timeSlot)
                  return (
                    <div key={`${date.toISOString()}-${timeSlot}`} className="p-2">
                      <TimeSlot date={date} timeSlot={timeSlot} reservation={reservation} onBook={handleSlotSelect} disabled={false} />
                    </div>
                  )
                })}
              </div>
            ))}
          </div>
        </div>

        <div className="mt-6 bg-white rounded-lg shadow-md p-6">
          <h3 className="font-bold text-gray-800 mb-4">Leyenda:</h3>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="flex items-center space-x-3">
              <div className="w-8 h-8 bg-green-50 border-2 border-green-300 rounded"></div>
              <span className="text-sm text-gray-700">Disponible</span>
            </div>
            <div className="flex items-center space-x-3">
              <div className="w-8 h-8 bg-red-50 border-2 border-red-300 rounded"></div>
              <span className="text-sm text-gray-700">Reservado</span>
            </div>
            <div className="flex items-center space-x-3">
              <div className="w-8 h-8 bg-gray-100 border-2 border-gray-200 rounded"></div>
              <span className="text-sm text-gray-700">Pasado</span>
            </div>
            <div className="flex items-center space-x-3">
              <div className="w-8 h-8 bg-gray-50 border-2 border-gray-200 rounded opacity-60"></div>
              <span className="text-sm text-gray-700">No disponible</span>
            </div>
          </div>
        </div>
      </div>

      {selectedSlot && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-xl shadow-2xl max-w-md w-full p-8">
            <h3 className="text-2xl font-bold text-gray-800 mb-4">
              Confirmar Reserva
            </h3>
            <p className="text-gray-600 mb-6">
              ¿Deseas reservar la pista para:
            </p>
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
              <button onClick={handleConfirmBooking} disabled={bookingLoading} className="flex-1 bg-green-600 hover:bg-green-700 text-white font-semibold py-3 rounded-lg transition disabled:opacity-50">
                {bookingLoading ? 'Reservando...' : 'Confirmar'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
