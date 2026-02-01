// Day detail modal

import { motion, AnimatePresence } from 'motion/react'
import { X, CheckCircle, Circle, XCircle } from 'lucide-react'
import { useHabitStore } from '../../store/habit-store'
import type { DayData } from '../../lib/api'

interface DayDetailModalProps {
  date: string
  dayData: DayData | null
}

export function DayDetailModal({ date, dayData }: DayDetailModalProps) {
  const { dayDetailModalOpen, closeDayDetailModal } = useHabitStore()
  
  if (!dayDetailModalOpen || !dayData) return null
  
  const formattedDate = new Date(date + 'T00:00:00').toLocaleDateString('en-US', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric'
  })
  
  const getStatusIcon = (status: 'done' | 'light' | 'skipped' | null) => {
    if (status === 'done') return <CheckCircle className="w-5 h-5 text-success" />
    if (status === 'light') return <Circle className="w-5 h-5 text-primary" />
    if (status === 'skipped') return <XCircle className="w-5 h-5 text-warning" />
    return <Circle className="w-5 h-5 text-text-tertiary" />
  }
  
  const getStatusLabel = (status: 'done' | 'light' | 'skipped' | null) => {
    if (status === 'done') return 'Completed'
    if (status === 'light') return 'Partial'
    if (status === 'skipped') return 'Skipped'
    return 'Not completed'
  }
  
  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
        {/* Backdrop */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={closeDayDetailModal}
          className="absolute inset-0 bg-black/50 backdrop-blur-sm"
        />
        
        {/* Modal */}
        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 20 }}
          transition={{ type: 'spring', stiffness: 300, damping: 30 }}
          className="relative w-full max-w-md bg-surface rounded-3xl shadow-elevated p-8 max-h-[80vh] overflow-y-auto"
        >
          {/* Close button */}
          <button
            onClick={closeDayDetailModal}
            className="absolute top-4 right-4 p-2 text-text-tertiary 
                     hover:text-text-primary transition-colors rounded-lg hover:bg-background"
            aria-label="Close modal"
          >
            <X className="w-5 h-5" />
          </button>
          
          {/* Header */}
          <div className="mb-6">
            <h2 className="text-2xl font-display font-bold text-text-primary mb-2">
              {formattedDate}
            </h2>
            <div className="flex items-center gap-4 text-sm">
              <span className="text-text-secondary">
                {dayData.completedHabits} / {dayData.totalHabits} habits completed
              </span>
              <span className="px-3 py-1 rounded-full bg-primary/10 text-primary font-semibold">
                {Math.round(dayData.completionPercentage)}%
              </span>
            </div>
          </div>
          
          {/* Habits list */}
          <div className="space-y-3">
            {dayData.habits.map((habit, index) => (
              <motion.div
                key={habit.id}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: index * 0.05 }}
                className="flex items-center gap-3 p-3 rounded-xl bg-background"
              >
                <span className="text-2xl">{habit.icon}</span>
                <div className="flex-1">
                  <p className="font-medium text-text-primary">{habit.name}</p>
                  <p className="text-xs text-text-tertiary">
                    {getStatusLabel(habit.status)}
                  </p>
                </div>
                {getStatusIcon(habit.status)}
              </motion.div>
            ))}
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  )
}
