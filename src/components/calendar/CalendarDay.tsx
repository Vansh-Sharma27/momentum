// Calendar day cell

import { motion } from 'motion/react'
import { CalendarPlant } from './CalendarPlant'
import type { DayData } from '../../lib/api'

interface CalendarDayProps {
  date: Date
  dayData: DayData | null
  isCurrentMonth: boolean
  isToday: boolean
  onClick: () => void
}

export function CalendarDay({ date, dayData, isCurrentMonth, isToday, onClick }: CalendarDayProps) {
  const dayNumber = date.getDate()
  const completionPercentage = dayData?.completionPercentage || 0
  
  return (
    <motion.button
      whileHover={{ scale: isCurrentMonth ? 1.05 : 1 }}
      whileTap={{ scale: isCurrentMonth ? 0.95 : 1 }}
      onClick={onClick}
      disabled={!isCurrentMonth}
      className={`
        relative aspect-square min-w-[44px] rounded-xl
        flex flex-col items-center justify-center gap-1
        transition-all duration-200
        focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary
        ${isCurrentMonth 
          ? 'bg-surface hover:bg-background cursor-pointer' 
          : 'bg-transparent text-text-tertiary cursor-default'
        }
        ${isToday && isCurrentMonth ? 'ring-2 ring-primary' : ''}
      `}
      aria-label={`${date.toLocaleDateString()}, ${completionPercentage}% completed`}
    >
      {/* Day number */}
      <span className={`
        text-xs font-medium
        ${isCurrentMonth ? 'text-text-primary' : 'text-text-tertiary'}
        ${isToday ? 'text-primary font-bold' : ''}
      `}>
        {dayNumber}
      </span>
      
      {/* Plant visualization */}
      {isCurrentMonth && dayData && (
        <CalendarPlant completionPercentage={completionPercentage} size={20} />
      )}
    </motion.button>
  )
}
