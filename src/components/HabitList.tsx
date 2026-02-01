import { motion, AnimatePresence } from 'motion/react'
import { HabitCard } from './HabitCard'
import type { HabitWithStatus } from '../lib/api'
import { Sprout, Plus } from 'lucide-react'

interface HabitListProps {
  habits: HabitWithStatus[]
  onDone: (habit: HabitWithStatus) => void
  onLight: (habit: HabitWithStatus) => void
  onSkip: (habit: HabitWithStatus) => void
  onAddHabit: () => void
  onDelete: (habit: HabitWithStatus) => void
  isLoading: boolean
  disabled?: boolean
}

export function HabitList({ habits, onDone, onLight, onSkip, onAddHabit, onDelete, isLoading, disabled }: HabitListProps) {
  if (isLoading) {
    return (
      <div className="space-y-4">
        {[1, 2, 3, 4].map((i) => (
          <motion.div
            key={i}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: i * 0.1 }}
            className="bg-surface rounded-2xl border border-border p-5"
            style={{ boxShadow: 'var(--shadow-soft)' }}
          >
            <div className="flex items-center gap-4">
              <div className="w-14 h-14 rounded-xl skeleton-shimmer" />
              <div className="flex-1">
                <div className="h-5 skeleton-shimmer rounded-lg w-40 mb-2" />
                <div className="h-4 skeleton-shimmer rounded-lg w-28" />
              </div>
              <div className="flex gap-2">
                <div className="w-10 h-10 skeleton-shimmer rounded-xl" />
                <div className="w-10 h-10 skeleton-shimmer rounded-xl" />
                <div className="w-10 h-10 skeleton-shimmer rounded-xl" />
              </div>
            </div>
          </motion.div>
        ))}
      </div>
    )
  }

  if (habits.length === 0) {
    return (
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-surface rounded-2xl border border-border p-10 text-center"
        style={{ boxShadow: 'var(--shadow-soft)' }}
      >
        <motion.div
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ delay: 0.2, type: 'spring', stiffness: 200 }}
          className="w-16 h-16 rounded-2xl bg-primary/10 flex items-center justify-center mx-auto mb-4"
        >
          <Sprout className="w-8 h-8 text-primary" />
        </motion.div>
        <h3 className="font-semibold text-lg text-text mb-2">Plant your first habit</h3>
        <p className="text-text-muted max-w-xs mx-auto mb-4">
          Start growing your garden of positive habits. Each one begins as a seed.
        </p>
        <motion.button
          onClick={onAddHabit}
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          className="mt-4 px-6 py-3 rounded-xl bg-primary text-white font-semibold hover:bg-primary-hover transition-colors cursor-pointer"
        >
          Plant your first seed
        </motion.button>
      </motion.div>
    )
  }

  const pendingHabits = habits.filter((h) => !h.completed_today)
  const completedHabits = habits.filter((h) => h.completed_today)

  return (
    <div className="space-y-8">
      <AnimatePresence mode="popLayout">
        {pendingHabits.length > 0 && (
          <motion.div
            key="pending"
            layout
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="space-y-4"
          >
            <motion.div
              layout
              className="flex items-center gap-3"
            >
              <h2 className="text-sm font-semibold text-text-muted uppercase tracking-wider">
                Today's Garden
              </h2>
              <div className="flex-1 h-px bg-border-muted" />
              <motion.button
                onClick={onAddHabit}
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                className="w-8 h-8 rounded-xl bg-primary/10 text-primary hover:bg-primary hover:text-white flex items-center justify-center transition-colors cursor-pointer"
                title="Add new habit"
                aria-label="Add new habit"
              >
                <Plus className="w-4 h-4" />
              </motion.button>
              <span className="text-xs font-medium text-text-muted bg-background px-2 py-1 rounded-full">
                {pendingHabits.length} to grow
              </span>
            </motion.div>

            <motion.div layout className="space-y-3">
              <AnimatePresence mode="popLayout">
                {pendingHabits.map((habit, index) => (
                  <motion.div
                    key={habit.id}
                    layout
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.95 }}
                    transition={{ delay: index * 0.05 }}
                  >
                    <HabitCard
                      habit={habit}
                      onDone={() => onDone(habit)}
                      onLight={() => onLight(habit)}
                      onSkip={() => onSkip(habit)}
                      onDelete={() => onDelete(habit)}
                      disabled={disabled}
                    />
                  </motion.div>
                ))}
              </AnimatePresence>
            </motion.div>
          </motion.div>
        )}

        {completedHabits.length > 0 && (
          <motion.div
            key="completed"
            layout
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="space-y-4"
          >
            <motion.div
              layout
              className="flex items-center gap-3"
            >
              <h2 className="text-sm font-semibold text-success uppercase tracking-wider">
                Nurtured Today
              </h2>
              <div className="flex-1 h-px bg-success/20" />
              <span className="text-xs font-medium text-success bg-success-bg px-2 py-1 rounded-full">
                {completedHabits.length} complete
              </span>
            </motion.div>

            <motion.div layout className="space-y-3">
              <AnimatePresence mode="popLayout">
                {completedHabits.map((habit, index) => (
                  <motion.div
                    key={habit.id}
                    layout
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.95 }}
                    transition={{ delay: index * 0.05 }}
                  >
                    <HabitCard
                      habit={habit}
                      onDone={() => {}}
                      onLight={() => {}}
                      onSkip={() => {}}
                      disabled
                    />
                  </motion.div>
                ))}
              </AnimatePresence>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
