// Calendar header with month navigation

import { motion } from 'motion/react'
import { ChevronLeft, ChevronRight } from 'lucide-react'

interface CalendarHeaderProps {
  year: number
  month: number  // 1-12
  onPrevMonth: () => void
  onNextMonth: () => void
}

const MONTH_NAMES = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December'
]

export function CalendarHeader({ year, month, onPrevMonth, onNextMonth }: CalendarHeaderProps) {
  const monthName = MONTH_NAMES[month - 1]
  
  return (
    <div className="flex items-center justify-between mb-6">
      <motion.button
        whileHover={{ scale: 1.1 }}
        whileTap={{ scale: 0.9 }}
        onClick={onPrevMonth}
        className="p-2 rounded-xl hover:bg-background transition-colors
                 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
        aria-label="Previous month"
      >
        <ChevronLeft className="w-6 h-6 text-text-primary" />
      </motion.button>
      
      <h2 className="text-2xl font-display font-bold text-text-primary">
        {monthName} {year}
      </h2>
      
      <motion.button
        whileHover={{ scale: 1.1 }}
        whileTap={{ scale: 0.9 }}
        onClick={onNextMonth}
        className="p-2 rounded-xl hover:bg-background transition-colors
                 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
        aria-label="Next month"
      >
        <ChevronRight className="w-6 h-6 text-text-primary" />
      </motion.button>
    </div>
  )
}
