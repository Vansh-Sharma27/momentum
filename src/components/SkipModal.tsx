import { motion, AnimatePresence } from 'motion/react'
import { X, Heart, Bed, Users, Calendar, HelpCircle } from 'lucide-react'
import { useState } from 'react'
import type { HabitWithStatus } from '../lib/api'

interface SkipModalProps {
  habit: HabitWithStatus
  onConfirm: (reason: string) => void
  onCancel: () => void
  isLoading: boolean
}

const skipReasons = [
  { id: 'rest', label: 'Resting today', icon: Bed, description: 'Taking care of yourself is progress too' },
  { id: 'social', label: 'Social commitment', icon: Users, description: 'Connections matter' },
  { id: 'reschedule', label: 'Rescheduling', icon: Calendar, description: "You'll get to it" },
  { id: 'self-care', label: 'Self-care', icon: Heart, description: 'Listening to your body' },
  { id: 'other', label: 'Something else', icon: HelpCircle, description: "And that's okay" },
]

export function SkipModal({ habit, onConfirm, onCancel, isLoading }: SkipModalProps) {
  const [selected, setSelected] = useState<string | null>(null)

  const handleConfirm = () => {
    if (selected) {
      onConfirm(selected)
    }
  }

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
              <div>
                <motion.h2
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.1 }}
                  className="text-xl font-bold text-text font-display"
                >
                  Skip mindfully
                </motion.h2>
                <motion.p
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.15 }}
                  className="text-sm text-text-muted mt-1"
                >
                  {habit.name}
                </motion.p>
              </div>

              <motion.button
                initial={{ opacity: 0, scale: 0 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: 0.2 }}
                whileHover={{ scale: 1.1 }}
                whileTap={{ scale: 0.95 }}
                onClick={onCancel}
                className="w-10 h-10 rounded-xl flex items-center justify-center text-text-muted hover:text-text hover:bg-border/50 transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </motion.button>
            </div>

            {/* Message */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.2 }}
              className="bg-primary/5 rounded-2xl p-4 mb-5"
            >
              <p className="text-sm text-text-secondary leading-relaxed">
                No guilt here. Life happens, and showing up to acknowledge that
                is still progress. <span className="text-primary font-medium">Your plant will simply pause</span>, waiting for you to return.
              </p>
            </motion.div>

            {/* Reasons */}
            <div className="space-y-2">
              {skipReasons.map((reason, index) => {
                const Icon = reason.icon
                const isSelected = selected === reason.id

                return (
                  <motion.button
                    key={reason.id}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.25 + index * 0.05 }}
                    onClick={() => setSelected(reason.id)}
                    whileHover={{ scale: 1.01 }}
                    whileTap={{ scale: 0.99 }}
                    className={`
                      w-full p-4 rounded-2xl border text-left transition-all duration-200 cursor-pointer
                      ${isSelected
                        ? 'border-primary bg-primary/5 shadow-sm'
                        : 'border-border hover:border-primary/30 hover:bg-surface-hover'
                      }
                    `}
                  >
                    <div className="flex items-center gap-4">
                      <motion.div
                        animate={{ scale: isSelected ? 1.1 : 1 }}
                        className={`
                          w-11 h-11 rounded-xl flex items-center justify-center shrink-0 transition-colors
                          ${isSelected ? 'bg-primary/15 text-primary' : 'bg-border/50 text-text-muted'}
                        `}
                      >
                        <Icon className="w-5 h-5" />
                      </motion.div>
                      <div className="min-w-0">
                        <p className={`font-semibold text-sm ${isSelected ? 'text-primary' : 'text-text'}`}>
                          {reason.label}
                        </p>
                        <p className="text-xs text-text-muted truncate">
                          {reason.description}
                        </p>
                      </div>

                      {/* Selection indicator */}
                      <motion.div
                        initial={false}
                        animate={{
                          scale: isSelected ? 1 : 0,
                          opacity: isSelected ? 1 : 0,
                        }}
                        className="w-6 h-6 rounded-full bg-primary flex items-center justify-center ml-auto shrink-0"
                      >
                        <svg className="w-3.5 h-3.5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}>
                          <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                        </svg>
                      </motion.div>
                    </div>
                  </motion.button>
                )
              })}
            </div>
          </div>

          {/* Footer */}
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5 }}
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
              whileHover={{ scale: selected ? 1.02 : 1 }}
              whileTap={{ scale: selected ? 0.98 : 1 }}
              onClick={handleConfirm}
              disabled={!selected || isLoading}
              className="flex-1 py-3 rounded-xl bg-primary text-white font-semibold hover:bg-primary-hover transition-colors cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isLoading ? (
                <motion.span
                  animate={{ opacity: [1, 0.5, 1] }}
                  transition={{ repeat: Infinity, duration: 1.5 }}
                >
                  Saving...
                </motion.span>
              ) : (
                'Skip with grace'
              )}
            </motion.button>
          </motion.div>
        </motion.div>
      </div>
    </AnimatePresence>
  )
}
