// Home page - main habit tracking view

import { useEffect, useCallback, useState } from 'react'
import { motion, AnimatePresence } from 'motion/react'
import { useHabitStore } from '../store/habit-store'
import { fetchHabits, fetchStats, fetchWeekStats, recordCompletion, createHabit, deleteHabit, fetchCoachMessage } from '../lib/api'
import type { HabitWithStatus, CreateHabitInput } from '../lib/api'

import { StatsPanel } from '../components/StatsPanel'
import { HabitList } from '../components/HabitList'
import { SkipModal } from '../components/SkipModal'
import { CompleteModal } from '../components/CompleteModal'
import { AddHabitModal } from '../components/AddHabitModal'
import { DeleteHabitModal } from '../components/DeleteHabitModal'
import { Celebration } from '../components/Celebration'
import { WeekView } from '../components/WeekView'

function getWeekDates() {
  const today = new Date()
  const dayOfWeek = today.getDay()
  const startOfWeek = new Date(today)
  startOfWeek.setDate(today.getDate() - dayOfWeek)

  return [...Array(7)].map((_, i) => {
    const date = new Date(startOfWeek)
    date.setDate(startOfWeek.getDate() + i)
    return {
      date: date.toISOString().split('T')[0],
      completed: Math.floor(Math.random() * 6),
      total: 6,
    }
  })
}

export default function HomePage() {
  const {
    habits,
    stats,
    isLoading,
    skipModalHabit,
    completeModalHabit,
    addHabitModalOpen,
    deleteModalHabit,
    celebrationSP,
    setHabits,
    setStats,
    setLoading,
    openSkipModal,
    closeSkipModal,
    openCompleteModal,
    closeCompleteModal,
    openAddHabitModal,
    closeAddHabitModal,
    openDeleteModal,
    closeDeleteModal,
    markHabitCompleted,
    addHabit,
    removeHabit,
    showCelebration,
    hideCelebration,
  } = useHabitStore()

  const [weekData, setWeekData] = useState(getWeekDates())
  const [actionLoading, setActionLoading] = useState(false)
  const [grokMessage, setGrokMessage] = useState<string | null>(null)
  const [isLoadingMessage, setIsLoadingMessage] = useState(false)

  const loadData = useCallback(async () => {
    setLoading(true)
    try {
      const [habitsData, statsData, weekStatsData] = await Promise.all([
        fetchHabits(),
        fetchStats(),
        fetchWeekStats(),
      ])
      setHabits(habitsData)
      setStats(statsData)
      setWeekData(weekStatsData)
    } catch (err) {
      console.error('Failed to load data:', err)
    } finally {
      setLoading(false)
    }
  }, [setHabits, setStats, setLoading])

  useEffect(() => {
    loadData()
  }, [loadData])

  const handleAction = async (
    habit: HabitWithStatus,
    status: 'done' | 'light' | 'skipped',
    skipReason?: string
  ) => {
    // Optimistic UI update - immediately show completion
    const spEarned = status === 'done' ? habit.base_sp : status === 'light' ? Math.floor(habit.base_sp * 0.5) : 5

    // Optimistically update the habit
    markHabitCompleted(habit.id, status)

    // Optimistically update stats
    if (stats) {
      setStats({
        ...stats,
        total_sp: stats.total_sp + spEarned,
        momentum: stats.momentum + (status === 'skipped' ? 1 : status === 'light' ? 2 : 3),
        today_completions: stats.today_completions + 1,
      })
    }

    // Show celebration immediately for better UX
    showCelebration(spEarned)

    setActionLoading(true)
    try {
      const result = await recordCompletion(habit.id, status, skipReason)
      // Update with actual server response
      setStats(result.stats)
    } catch (err) {
      console.error('Failed to record completion:', err)
      // Could implement rollback here if needed
    } finally {
      setActionLoading(false)
    }
  }

  const handleDone = async (habit: HabitWithStatus) => {
    openCompleteModal(habit)
    setGrokMessage(null)
    setIsLoadingMessage(true)
    try {
      const message = await fetchCoachMessage(
        `I'm about to complete my "${habit.name}" habit. Give me encouragement!`
      )
      setGrokMessage(message)
    } catch (error) {
      console.error('Failed to fetch coach message:', error)
    } finally {
      setIsLoadingMessage(false)
    }
  }
  const handleLight = (habit: HabitWithStatus) => handleAction(habit, 'light')
  const handleSkip = (habit: HabitWithStatus) => openSkipModal(habit)

  const handleCompleteConfirm = () => {
    if (completeModalHabit) {
      handleAction(completeModalHabit, 'done')
      closeCompleteModal()
    }
  }

  const handleSkipConfirm = (reason: string) => {
    if (skipModalHabit) {
      handleAction(skipModalHabit, 'skipped', reason)
      closeSkipModal()
    }
  }

  const handleAddHabit = async (input: CreateHabitInput) => {
    // Generate temporary ID for optimistic update
    const tempId = `temp-${Date.now()}`
    const newHabit: HabitWithStatus = {
      ...input,
      id: tempId,
      flow_id: null,
      is_active: 1,
      created_at: new Date().toISOString(),
      completed_today: false,
      today_status: null,
      current_streak: 0,
    }
    
    // Optimistic update
    addHabit(newHabit)
    closeAddHabitModal()
    
    setActionLoading(true)
    try {
      const created = await createHabit(input)
      // Replace temp habit with real one
      removeHabit(tempId)
      addHabit({ ...created, completed_today: false, today_status: null, current_streak: 0 })
    } catch (err) {
      console.error('Failed to create habit:', err)
      removeHabit(tempId) // Rollback
    } finally {
      setActionLoading(false)
    }
  }

  const handleDeleteHabit = async () => {
    if (!deleteModalHabit) return
    const habitId = deleteModalHabit.id
    
    // Optimistic update
    removeHabit(habitId)
    closeDeleteModal()
    
    setActionLoading(true)
    try {
      await deleteHabit(habitId)
    } catch (err) {
      console.error('Failed to delete habit:', err)
      // Rollback by re-fetching
      loadData()
    } finally {
      setActionLoading(false)
    }
  }

  return (
    <>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        className="max-w-xl mx-auto px-5 pb-12 pt-8"
      >
        <div className="space-y-6">
          <StatsPanel stats={stats} isLoading={isLoading} />
          <WeekView data={weekData} isLoading={isLoading} />
          <HabitList
            habits={habits}
            onDone={handleDone}
            onLight={handleLight}
            onSkip={handleSkip}
            onAddHabit={openAddHabitModal}
            onDelete={openDeleteModal}
            isLoading={isLoading}
            disabled={actionLoading}
          />
        </div>

        {/* Footer */}
        <motion.footer
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1 }}
          className="mt-12 text-center"
        >
          <p className="text-xs text-text-muted">
            Plants pause, they never die. Keep growing.
          </p>
        </motion.footer>
      </motion.div>

      <AnimatePresence>
        {completeModalHabit && (
          <CompleteModal
            habit={completeModalHabit}
            onConfirm={handleCompleteConfirm}
            onCancel={closeCompleteModal}
            isLoading={actionLoading}
            grokMessage={grokMessage}
            isLoadingMessage={isLoadingMessage}
          />
        )}
      </AnimatePresence>

      <AnimatePresence>
        {skipModalHabit && (
          <SkipModal
            habit={skipModalHabit}
            onConfirm={handleSkipConfirm}
            onCancel={closeSkipModal}
            isLoading={actionLoading}
          />
        )}
      </AnimatePresence>

      <AnimatePresence>
        {addHabitModalOpen && (
          <AddHabitModal
            onConfirm={handleAddHabit}
            onCancel={closeAddHabitModal}
            isLoading={actionLoading}
          />
        )}
      </AnimatePresence>

      <AnimatePresence>
        {deleteModalHabit && (
          <DeleteHabitModal
            habit={deleteModalHabit}
            onConfirm={handleDeleteHabit}
            onCancel={closeDeleteModal}
            isLoading={actionLoading}
          />
        )}
      </AnimatePresence>

      <AnimatePresence>
        {celebrationSP !== null && (
          <Celebration sp={celebrationSP} onComplete={hideCelebration} />
        )}
      </AnimatePresence>
    </>
  )
}
