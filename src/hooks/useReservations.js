import { useState, useEffect } from 'react'
import { supabase } from '../lib/supabase'
import { getCurrentWeekDates, getWeekStartDate } from '../lib/dateUtils'

export const useReservations = () => {
  const [reservations, setReservations] = useState([])
  const [loading, setLoading] = useState(true)

  const fetchReservations = async () => {
    try {
      const weekStart = getWeekStartDate(new Date())
      
      const { data, error } = await supabase
        .from('reservations')
        .select('*')
        .eq('week_start_date', weekStart)

      if (error) throw error

      setReservations(data || [])
    } catch (error) {
      console.error('Error fetching reservations:', error)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchReservations()

    // Subscribe to real-time changes
    const channel = supabase
      .channel('reservations-changes')
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'reservations'
        },
        () => {
          fetchReservations()
        }
      )
      .subscribe()

    return () => {
      supabase.removeChannel(channel)
    }
  }, [])

  return { reservations, loading, refetch: fetchReservations }
}
