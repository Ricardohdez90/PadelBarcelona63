import { startOfWeek, addDays, format, parseISO } from 'date-fns'
import { es } from 'date-fns/locale'

// Get Monday of current week in Europe/Madrid timezone
export const getCurrentWeekStart = () => {
  const now = new Date()
  const monday = startOfWeek(now, { weekStartsOn: 1 })
  return monday
}

// Get array of dates for current week (Monday-Sunday)
export const getCurrentWeekDates = () => {
  const monday = getCurrentWeekStart()
  return Array.from({ length: 7 }, (_, i) => addDays(monday, i))
}

// Format date for display
export const formatDate = (date, formatStr = 'EEEE d MMM') => {
  return format(date, formatStr, { locale: es })
}

// Generate time slots (10:00 - 22:00, 1 hour each)
export const TIME_SLOTS = [
  '10:00', '11:00', '12:00', '13:00', '14:00', '15:00',
  '16:00', '17:00', '18:00', '19:00', '20:00', '21:00'
]

// Create datetime from date and time slot
export const createDateTime = (date, timeSlot) => {
  const [hours] = timeSlot.split(':')
  const datetime = new Date(date)
  datetime.setHours(parseInt(hours), 0, 0, 0)
  return datetime
}

// Format datetime for Supabase (ISO string)
export const toISOString = (date) => {
  return date.toISOString()
}

// Check if slot is in the past
export const isSlotInPast = (date, timeSlot) => {
  const slotDateTime = createDateTime(date, timeSlot)
  return slotDateTime < new Date()
}

// Get week start date for database query
export const getWeekStartDate = (date) => {
  const monday = startOfWeek(date, { weekStartsOn: 1 })
  return format(monday, 'yyyy-MM-dd')
}
