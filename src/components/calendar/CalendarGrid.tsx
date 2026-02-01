// Calendar grid (7x6 days)

import { motion } from 'motion/react'
import { CalendarDay } from './CalendarDay'
import { useHabitStore } from '../../store/habit-store'
import type { MonthCompletionData } from '../../lib/api'

interface CalendarGridProps {
  year: number
  month: number  // 1-12
  monthData: MonthCompletionData | null
  onDayClick: (date: string) => void
}

const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']

export function CalendarGrid({ year, month, monthData, onDayClick }: CalendarGridProps) {
  const { setSelectedDate, openDayDetailModal } = useHabitStore()
  
  // Get first day of month and total days
  const firstDay = new Date(year, month - 1, 1)
  const lastDay = new Date(year, month, 0)
  const daysInMonth = lastDay.getDate()
  const startDayOfWeek = firstDay.getDay()
  
  // Get today for comparison
  const today = new Date()
  const isCurrentMonth = today.getFullYear() === year && today.getMonth() === month - 1
  const todayDate = today.getDate()
  
  // Build calendar grid (6 weeks)
  const days: Array<{ date: Date; isCurrentMonth: boolean; isToday: boolean }> = []
  
  // Previous month days
  const prevMonth = month === 1 ? 12 : month - 1
  const prevYear = month === 1 ? year - 1 : year
  const daysInPrevMonth = new Date(prevYear, prevMonth, 0).getDate()
  
  for (let i = startDayOfWeek - 1; i >= 0; i--) {
    days.push({
      date: new Date(prevYear, prevMonth - 1, daysInPrevMonth - i),
      isCurrentMonth: false,
      isToday: false
    })
  }
  
  // Current month days
  for (let day = 1; day <= daysInMonth; day++) {
    const date = new Date(year, month - 1, day)
    days.push({
      date,
      isCurrentMonth: true,
      isToday: isCurrentMonth && day === todayDate
    })
  }
  
  // Next month days to fill grid (42 cells = 6 weeks)
  const remainingDays = 42 - days.length
  const nextMonth = month === 12 ? 1 : month + 1
  const nextYear = month === 12 ? year + 1 : year
  
  for (let day = 1; day <= remainingDays; day++) {
    days.push({
      date: new Date(nextYear, nextMonth - 1, day),
      isCurrentMonth: false,
      isToday: false
    })
  }
  
  const handleDayClick = (date: Date, isCurrentMonthDay: boolean) => {
    if (!isCurrentMonthDay) return
    
    const dateStr = date.toISOString().split('T')[0]
    setSelectedDate(dateStr)
    openDayDetailModal()
    onDayClick(dateStr)
  }
  
  return (
    <div className="space-y-2">
      {/* Weekday headers */}
      <div className="grid grid-cols-7 gap-2">
        {WEEKDAYS.map((day) => (
          <div
            key={day}
            className="text-center text-xs font-semibold text-text-tertiary py-2"
          >
            {day}
          </div>
        ))}
      </div>
      
      {/* Calendar days */}
      <div className="grid grid-cols-7 gap-2">
        {days.map((day, index) => {
          const dateStr = day.date.toISOString().split('T')[0]
          const dayData = monthData?.days[dateStr] || null
          
          return (
            <motion.div
              key={`${day.date.toISOString()}-${index}`}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.01 }}
            >
              <CalendarDay
                date={day.date}
                dayData={dayData}
                isCurrentMonth={day.isCurrentMonth}
                isToday={day.isToday}
                onClick={() => handleDayClick(day.date, day.isCurrentMonth)}
              />
            </motion.div>
          )
        })}
      </div>
    </div>
  )
}
