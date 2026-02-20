import { parseISO, isSameMinute } from 'date-fns'
import { TIME_SLOTS, createDateTime, isSlotInPast } from '../lib/dateUtils'

export default function TimeSlot({ date, timeSlot, reservation, onBook, disabled }) {
  const slotDateTime = createDateTime(date, timeSlot)
  const isPast = isSlotInPast(date, timeSlot)
  const isBooked = !!reservation

  const handleClick = () => {
    if (!disabled && !isPast && !isBooked) {
      onBook(date, timeSlot)
    }
  }

  let slotClasses = 'p-3 sm:p-4 rounded-lg border-2 transition-all duration-200 min-h-[60px] sm:min-h-[70px] flex flex-col justify-center '
  
  if (isPast) {
    slotClasses += 'bg-gray-100 border-gray-200 cursor-not-allowed opacity-50'
  } else if (isBooked) {
    slotClasses += 'bg-red-50 border-red-300 cursor-not-allowed'
  } else if (disabled) {
    slotClasses += 'bg-gray-50 border-gray-200 cursor-not-allowed opacity-60'
  } else {
    slotClasses += 'bg-green-50 border-green-300 hover:bg-green-100 hover:border-green-400 hover:shadow-md cursor-pointer active:scale-95'
  }

  return (
    <div onClick={handleClick} className={slotClasses}>
      <div className="text-xs sm:text-sm font-semibold text-gray-700 mb-1">
        {timeSlot}
      </div>
      {isBooked ? (
        <div className="text-[10px] sm:text-xs text-red-600 font-medium truncate">
          {reservation.apartment_id}
        </div>
      ) : isPast ? (
        <div className="text-[10px] sm:text-xs text-gray-400">
          Pasado
        </div>
      ) : disabled ? (
        <div className="text-[10px] sm:text-xs text-gray-400">
          No disponible
        </div>
      ) : (
        <div className="text-[10px] sm:text-xs text-green-600 font-medium">
          Disponible
        </div>
      )}
    </div>
  )
}
