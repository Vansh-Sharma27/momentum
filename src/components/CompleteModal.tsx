import { motion, AnimatePresence } from 'motion/react'
import { X, Check, Sparkles } from 'lucide-react'
import type { HabitWithStatus } from '../lib/api'

interface CompleteModalProps {
  habit: HabitWithStatus
  onConfirm: () => void
  onCancel: () => void
  isLoading: boolean
  grokMessage?: string | null
  isLoadingMessage?: boolean
}

export function CompleteModal({ 
  habit, 
  onConfirm, 
  onCancel, 
  isLoading,
  grokMessage = null,
  isLoadingMessage = false
}: CompleteModalProps) {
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
                  className="w-12 h-12 rounded-2xl bg-primary/10 flex items-center justify-center shrink-0"
                >
                  <Check className="w-6 h-6 text-primary" />
                </motion.div>
                <div>
                  <motion.h2
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.15 }}
                    className="text-xl font-bold text-text font-display"
                  >
                    Complete habit?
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
              >
                <X className="w-5 h-5" />
              </motion.button>
            </div>

            {/* Confirmation Message */}
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 }}
              className="mb-5"
            >
              <p className="text-base text-text-secondary leading-relaxed">
                Are you sure you want to mark this habit as complete?
              </p>
            </motion.div>

            {/* Grok API Message Placeholder */}
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.35 }}
              className="bg-primary/5 rounded-2xl p-4 mb-5 min-h-[80px] flex flex-col justify-center"
            >
              {isLoadingMessage ? (
                <div className="space-y-2">
                  <div className="skeleton-shimmer h-4 w-full rounded" />
                  <div className="skeleton-shimmer h-4 w-3/4 rounded" />
                </div>
              ) : grokMessage ? (
                <div className="flex items-start gap-3">
                  <motion.div
                    initial={{ scale: 0, rotate: -180 }}
                    animate={{ scale: 1, rotate: 0 }}
                    transition={{ type: 'spring', stiffness: 400, damping: 20 }}
                    className="shrink-0"
                  >
                    <Sparkles className="w-5 h-5 text-primary" />
                  </motion.div>
                  <p className="text-sm text-text-secondary leading-relaxed">
                    {grokMessage}
                  </p>
                </div>
              ) : (
                <div className="flex items-center gap-3 text-text-muted">
                  <Sparkles className="w-5 h-5 shrink-0 opacity-50" />
                  <p className="text-sm italic">
                    Motivational message will appear here...
                  </p>
                </div>
              )}
            </motion.div>

            {/* Reward Preview */}
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.4 }}
              className="bg-success-bg/30 border border-success/20 rounded-2xl p-4"
            >
              <div className="flex items-center gap-3">
                <div className="text-2xl">🌱</div>
                <div>
                  <p className="text-sm font-semibold text-success">
                    You'll earn {habit.base_sp} SP
                  </p>
                  <p className="text-xs text-text-muted mt-0.5">
                    Your plant will grow stronger
                  </p>
                </div>
              </div>
            </motion.div>
          </div>

          {/* Footer */}
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.45 }}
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
              className="flex-1 py-3 rounded-xl bg-primary text-white font-semibold hover:bg-primary-hover transition-colors cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isLoading ? (
                <motion.span
                  animate={{ opacity: [1, 0.5, 1] }}
                  transition={{ repeat: Infinity, duration: 1.5 }}
                >
                  Completing...
                </motion.span>
              ) : (
                'Yes, Complete!'
              )}
            </motion.button>
          </motion.div>
        </motion.div>
      </div>
    </AnimatePresence>
  )
}
