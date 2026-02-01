// Main calendar view container

import { motion } from 'motion/react'
import { CalendarHeader } from './CalendarHeader'
import { CalendarGrid } from './CalendarGrid'
import type { MonthCompletionData } from '../../lib/api'

interface CalendarViewProps {
  year: number
  month: number  // 1-12
  monthData: MonthCompletionData | null
  onPrevMonth: () => void
  onNextMonth: () => void
  onDayClick: (date: string) => void
}

export function CalendarView({
  year,
  month,
  monthData,
  onPrevMonth,
  onNextMonth,
  onDayClick
}: CalendarViewProps) {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="max-w-xl mx-auto px-5 pb-12"
    >
      <div className="bg-surface rounded-3xl p-6 shadow-soft border border-border">
        <CalendarHeader
          year={year}
          month={month}
          onPrevMonth={onPrevMonth}
          onNextMonth={onNextMonth}
        />
        
        <CalendarGrid
          year={year}
          month={month}
          monthData={monthData}
          onDayClick={onDayClick}
        />
      </div>
      
      {/* Legend */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.3 }}
        className="mt-6 flex items-center justify-center gap-6 text-sm text-text-secondary"
      >
        <div className="flex items-center gap-2">
          <div className="w-3 h-3 rounded-full bg-gray-300" />
          <span>0%</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-3 h-3 rounded-full bg-green-300" />
          <span>1-50%</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-3 h-3 rounded-full bg-green-500" />
          <span>51-99%</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-3 h-3 rounded-full bg-pink-500" />
          <span>100%</span>
        </div>
      </motion.div>
    </motion.div>
  )
}
