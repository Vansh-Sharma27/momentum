// Calendar page with month navigation

import { useEffect, useState } from 'react'
import { motion, AnimatePresence } from 'motion/react'
import { CalendarView } from '../components/calendar/CalendarView'
import { DayDetailModal } from '../components/calendar/DayDetailModal'
import { useHabitStore } from '../store/habit-store'
import { fetchMonthData, fetchDayData } from '../lib/api'
import type { MonthCompletionData, DayData } from '../lib/api'

// Generate random demo data for a month
function generateDemoMonthData(year: number, month: number): MonthCompletionData {
  const daysInMonth = new Date(year, month, 0).getDate()
  const days: Record<string, DayData> = {}
  
  for (let day = 1; day <= daysInMonth; day++) {
    const dateStr = `${year}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`
    const totalHabits = 6
    const completedHabits = Math.floor(Math.random() * (totalHabits + 1))
    
    days[dateStr] = {
      totalHabits,
      completedHabits,
      completionPercentage: (completedHabits / totalHabits) * 100,
      habits: [
        { id: '1', name: 'Morning meditation', icon: '🧠', status: completedHabits > 0 ? 'done' : null },
        { id: '2', name: '30 min exercise', icon: '💪', status: completedHabits > 1 ? 'done' : null },
        { id: '3', name: 'Read 20 pages', icon: '📚', status: completedHabits > 2 ? 'light' : null },
        { id: '4', name: 'Drink 8 glasses water', icon: '💧', status: completedHabits > 3 ? 'done' : null },
        { id: '5', name: 'Work on side project', icon: '🎨', status: completedHabits > 4 ? 'skipped' : null },
        { id: '6', name: 'Connect with a friend', icon: '👥', status: completedHabits > 5 ? 'done' : null },
      ]
    }
  }
  
  return { days }
}

export default function CalendarPage() {
  const {
    currentViewMonth,
    setCurrentViewMonth,
    monthData,
    setMonthData,
    selectedDate
  } = useHabitStore()
  
  const [loading, setLoading] = useState(false)
  const [useDemoMode, setUseDemoMode] = useState(false)
  const [selectedDayData, setSelectedDayData] = useState<DayData | null>(null)
  
  const { year, month } = currentViewMonth
  const monthKey = `${year}-${String(month).padStart(2, '0')}`
  const currentMonthData = monthData[monthKey] || null
  
  // Load month data
  useEffect(() => {
    async function loadMonthData() {
      // Check if we already have this month's data
      if (monthData[monthKey]) {
        return
      }
      
      setLoading(true)
      try {
        const data = await fetchMonthData(year, month)
        setMonthData(monthKey, data)
        setUseDemoMode(false)
      } catch (error) {
        // Backend not available - use demo data
        const demoData = generateDemoMonthData(year, month)
        setMonthData(monthKey, demoData)
        setUseDemoMode(true)
      } finally {
        setLoading(false)
      }
    }
    
    loadMonthData()
  }, [year, month, monthKey, monthData, setMonthData])
  
  // Load day data when a day is selected
  useEffect(() => {
    if (!selectedDate || !currentMonthData) {
      setSelectedDayData(null)
      return
    }
    
    async function loadDayData() {
      if (!selectedDate || !currentMonthData) return
      
      if (currentMonthData.days[selectedDate]) {
        setSelectedDayData(currentMonthData.days[selectedDate])
        return
      }
      
      try {
        const data = await fetchDayData(selectedDate)
        setSelectedDayData(data)
      } catch (error) {
        console.error('Failed to load day data:', error)
      }
    }
    
    loadDayData()
  }, [selectedDate, currentMonthData])
  
  const handlePrevMonth = () => {
    if (month === 1) {
      setCurrentViewMonth(year - 1, 12)
    } else {
      setCurrentViewMonth(year, month - 1)
    }
  }
  
  const handleNextMonth = () => {
    if (month === 12) {
      setCurrentViewMonth(year + 1, 1)
    } else {
      setCurrentViewMonth(year, month + 1)
    }
  }
  
  const handleDayClick = () => {
    // Day data will be loaded by useEffect
  }
  
  if (loading && !currentMonthData) {
    return (
      <div className="max-w-xl mx-auto px-5 py-12 flex items-center justify-center">
        <div className="text-center space-y-4">
          <div className="w-12 h-12 border-4 border-primary border-t-transparent 
                        rounded-full animate-spin mx-auto" />
          <p className="text-text-secondary">Loading calendar...</p>
        </div>
      </div>
    )
  }
  
  return (
    <>
      {useDemoMode && (
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="max-w-xl mx-auto px-5 pt-5"
        >
          <div className="px-4 py-3 bg-warning-bg/50 border border-warning/20 rounded-2xl">
            <p className="text-sm text-warning font-semibold">Demo Mode</p>
            <p className="text-xs text-text-muted mt-0.5">
              Calendar data is simulated. Connect to backend for real completion history.
            </p>
          </div>
        </motion.div>
      )}
      
      <CalendarView
        year={year}
        month={month}
        monthData={currentMonthData}
        onPrevMonth={handlePrevMonth}
        onNextMonth={handleNextMonth}
        onDayClick={handleDayClick}
      />
      
      <AnimatePresence>
        {selectedDate && selectedDayData && (
          <DayDetailModal date={selectedDate} dayData={selectedDayData} />
        )}
      </AnimatePresence>
    </>
  )
}
