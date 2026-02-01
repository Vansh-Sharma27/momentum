import { motion, AnimatePresence } from 'motion/react'
import { X, AlertTriangle } from 'lucide-react'
import type { HabitWithStatus } from '../lib/api'

interface DeleteHabitModalProps {
  habit: HabitWithStatus
  onConfirm: () => void
  onCancel: () => void
  isLoading: boolean
}

export function DeleteHabitModal({ habit, onConfirm, onCancel, isLoading }: DeleteHabitModalProps) {
  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
        {/* Backdrop */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="absolute inset-0 bg-text/30 backdrop-blur-sm"
          onClick={onCancel}
        />

        {/* Modal */}
        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 20 }}
          transition={{ type: 'spring', stiffness: 300, damping: 30 }}
          className="relative bg-surface rounded-3xl max-w-md w-full overflow-hidden"
          style={{ boxShadow: 'var(--shadow-elevated)' }}
        >
          <div className="p-6">
            {/* Header */}
            <div className="flex items-start justify-between mb-5">
              <div className="flex items-center gap-3">
                <motion.div
                  initial={{ scale: 0, rotate: -180 }}
                  animate={{ scale: 1, rotate: 0 }}
                  transition={{ type: 'spring', stiffness: 300, damping: 20, delay: 0.1 }}
                  className="w-12 h-12 rounded-2xl bg-red-500/10 flex items-center justify-center shrink-0"
                >
                  <AlertTriangle className="w-6 h-6 text-red-500" />
                </motion.div>
                <div>
                  <motion.h2
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.15 }}
                    className="text-xl font-bold text-text font-display"
                  >
                    Delete habit?
                  </motion.h2>
                  <motion.p
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.2 }}
                    className="text-sm text-text-muted mt-0.5"
                  >
                    {habit.name}
                  </motion.p>
                </div>
              </div>

              <motion.button
                initial={{ opacity: 0, scale: 0 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: 0.25 }}
                whileHover={{ scale: 1.1 }}
                whileTap={{ scale: 0.95 }}
                onClick={onCancel}
                className="w-10 h-10 rounded-xl flex items-center justify-center text-text-muted hover:text-text hover:bg-border/50 transition-colors cursor-pointer"
                aria-label="Close"
              >
                <X className="w-5 h-5" />
              </motion.button>
            </div>

            {/* Habit Details */}
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 }}
              className="bg-background rounded-2xl p-4 mb-5"
            >
              <div className="flex items-center gap-3">
                <div className="text-3xl">{habit.icon}</div>
                <div className="flex-1">
                  <p className="font-semibold text-text">{habit.name}</p>
                  <div className="flex items-center gap-2 mt-1">
                    <span className="text-xs px-2 py-0.5 rounded-full bg-border/50 text-text-muted">
                      {habit.category}
                    </span>
                    {habit.current_streak > 0 && (
                      <span className="text-xs px-2 py-0.5 rounded-full bg-primary/10 text-primary font-medium">
                        {habit.current_streak}d streak
                      </span>
                    )}
                  </div>
                </div>
              </div>
            </motion.div>

            {/* Warning Message */}
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.35 }}
              className="bg-red-500/5 border border-red-500/20 rounded-2xl p-4"
            >
              <p className="text-sm text-text-secondary leading-relaxed">
                This will permanently remove this habit and all its history.{' '}
                <span className="text-red-500 font-semibold">Your plant will be uprooted.</span>
              </p>
              {habit.current_streak > 0 && (
                <p className="text-sm text-text-muted mt-2">
                  You'll lose your {habit.current_streak}-day streak.
                </p>
              )}
            </motion.div>
          </div>

          {/* Footer */}
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 }}
            className="px-6 py-5 bg-background border-t border-border flex gap-3"
          >
            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={onCancel}
              disabled={isLoading}
              className="flex-1 py-3 rounded-xl border border-border text-text font-semibold hover:bg-surface-hover transition-colors cursor-pointer disabled:opacity-50"
            >
              Cancel
            </motion.button>
            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={onConfirm}
              disabled={isLoading}
              className="flex-1 py-3 rounded-xl bg-red-500 text-white font-semibold hover:bg-red-600 transition-colors cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isLoading ? (
                <motion.span
                  animate={{ opacity: [1, 0.5, 1] }}
                  transition={{ repeat: Infinity, duration: 1.5 }}
                >
                  Deleting...
                </motion.span>
              ) : (
                'Delete Habit'
              )}
            </motion.button>
          </motion.div>
        </motion.div>
      </div>
    </AnimatePresence>
  )
}
