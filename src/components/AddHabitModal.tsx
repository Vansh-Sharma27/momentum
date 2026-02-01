import { motion, AnimatePresence } from 'motion/react'
import { X, Sparkles } from 'lucide-react'
import { useState } from 'react'
import type { CreateHabitInput } from '../lib/api'

interface AddHabitModalProps {
  onConfirm: (habit: CreateHabitInput) => void
  onCancel: () => void
  isLoading: boolean
}

const presetIcons = ['🌱', '🌿', '🌳', '🌻', '🧠', '💪', '📚', '🎨', '👥', '💧', '🏃', '🧘']

const categories = [
  { id: 'mind', label: 'Mind', icon: '🧠' },
  { id: 'health', label: 'Health', icon: '💪' },
  { id: 'creative', label: 'Creative', icon: '🎨' },
  { id: 'social', label: 'Social', icon: '👥' },
]

const difficultyLevels = [
  { level: 1, label: 'Easy', sp: 10, description: 'Quick and simple' },
  { level: 2, label: 'Medium', sp: 20, description: 'Takes some effort' },
  { level: 3, label: 'Hard', sp: 30, description: 'Challenging goal' },
]

export function AddHabitModal({ onConfirm, onCancel, isLoading }: AddHabitModalProps) {
  const [name, setName] = useState('')
  const [icon, setIcon] = useState('🌱')
  const [category, setCategory] = useState('mind')
  const [difficulty, setDifficulty] = useState(2)

  const handleConfirm = () => {
    if (name.trim().length >= 3) {
      onConfirm({
        name: name.trim(),
        icon,
        category,
        base_sp: difficulty * 10,
        difficulty,
      })
    }
  }

  const isValid = name.trim().length >= 3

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
                  <Sparkles className="w-6 h-6 text-primary" />
                </motion.div>
                <div>
                  <motion.h2
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.15 }}
                    className="text-xl font-bold text-text font-display"
                  >
                    Plant a new habit
                  </motion.h2>
                  <motion.p
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.2 }}
                    className="text-sm text-text-muted mt-0.5"
                  >
                    Watch it grow day by day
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

            {/* Form */}
            <div className="space-y-5">
              {/* Name Input */}
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.3 }}
              >
                <label htmlFor="habit-name" className="block text-sm font-semibold text-text mb-2">
                  Habit Name
                </label>
                <input
                  id="habit-name"
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g., Morning meditation"
                  className="w-full px-4 py-3 rounded-xl border border-border bg-background text-text placeholder:text-text-muted focus:outline-none focus:ring-2 focus:ring-primary/50 focus:border-primary transition-colors"
                  autoFocus
                />
                {name.length > 0 && name.trim().length < 3 && (
                  <p className="text-xs text-text-muted mt-1">At least 3 characters required</p>
                )}
              </motion.div>

              {/* Icon Selector */}
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.35 }}
              >
                <label className="block text-sm font-semibold text-text mb-2">
                  Icon
                </label>
                <div className="grid grid-cols-6 gap-2">
                  {presetIcons.map((emoji, index) => (
                    <motion.button
                      key={emoji}
                      initial={{ opacity: 0, scale: 0 }}
                      animate={{ opacity: 1, scale: 1 }}
                      transition={{ delay: 0.4 + index * 0.02 }}
                      onClick={() => setIcon(emoji)}
                      whileHover={{ scale: 1.1 }}
                      whileTap={{ scale: 0.95 }}
                      className={`
                        w-full aspect-square rounded-xl flex items-center justify-center text-2xl transition-all cursor-pointer
                        ${icon === emoji 
                          ? 'bg-primary/20 ring-2 ring-primary' 
                          : 'bg-background hover:bg-border/30'
                        }
                      `}
                      type="button"
                    >
                      {emoji}
                    </motion.button>
                  ))}
                </div>
              </motion.div>

              {/* Category Selector */}
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.4 }}
              >
                <label className="block text-sm font-semibold text-text mb-2">
                  Category
                </label>
                <div className="grid grid-cols-2 gap-2">
                  {categories.map((cat, index) => (
                    <motion.button
                      key={cat.id}
                      initial={{ opacity: 0, x: -10 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: 0.45 + index * 0.05 }}
                      onClick={() => setCategory(cat.id)}
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.98 }}
                      className={`
                        p-3 rounded-xl border text-left transition-all cursor-pointer
                        ${category === cat.id 
                          ? 'border-primary bg-primary/5 shadow-sm' 
                          : 'border-border hover:border-primary/30 hover:bg-surface-hover'
                        }
                      `}
                      type="button"
                    >
                      <div className="flex items-center gap-2">
                        <span className="text-xl">{cat.icon}</span>
                        <span className={`text-sm font-semibold ${category === cat.id ? 'text-primary' : 'text-text'}`}>
                          {cat.label}
                        </span>
                      </div>
                    </motion.button>
                  ))}
                </div>
              </motion.div>

              {/* Difficulty Selector */}
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.5 }}
              >
                <label className="block text-sm font-semibold text-text mb-2">
                  Difficulty
                </label>
                <div className="space-y-2">
                  {difficultyLevels.map((level, index) => (
                    <motion.button
                      key={level.level}
                      initial={{ opacity: 0, x: -10 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: 0.55 + index * 0.05 }}
                      onClick={() => setDifficulty(level.level)}
                      whileHover={{ scale: 1.01 }}
                      whileTap={{ scale: 0.99 }}
                      className={`
                        w-full p-3 rounded-xl border text-left transition-all cursor-pointer
                        ${difficulty === level.level 
                          ? 'border-primary bg-primary/5 shadow-sm' 
                          : 'border-border hover:border-primary/30 hover:bg-surface-hover'
                        }
                      `}
                      type="button"
                    >
                      <div className="flex items-center justify-between">
                        <div>
                          <p className={`text-sm font-semibold ${difficulty === level.level ? 'text-primary' : 'text-text'}`}>
                            {level.label}
                          </p>
                          <p className="text-xs text-text-muted">{level.description}</p>
                        </div>
                        <div className={`px-2 py-1 rounded-lg text-xs font-semibold ${
                          difficulty === level.level 
                            ? 'bg-primary/20 text-primary' 
                            : 'bg-border/50 text-text-muted'
                        }`}>
                          +{level.sp} SP
                        </div>
                      </div>
                    </motion.button>
                  ))}
                </div>
              </motion.div>
            </div>
          </div>

          {/* Footer */}
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.6 }}
            className="px-6 py-5 bg-background border-t border-border flex gap-3"
          >
            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={onCancel}
              disabled={isLoading}
              className="flex-1 py-3 rounded-xl border border-border text-text font-semibold hover:bg-surface-hover transition-colors cursor-pointer disabled:opacity-50"
              type="button"
            >
              Cancel
            </motion.button>
            <motion.button
              whileHover={{ scale: isValid ? 1.02 : 1 }}
              whileTap={{ scale: isValid ? 0.98 : 1 }}
              onClick={handleConfirm}
              disabled={!isValid || isLoading}
              className="flex-1 py-3 rounded-xl bg-primary text-white font-semibold hover:bg-primary-hover transition-colors cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
              type="button"
            >
              {isLoading ? (
                <motion.span
                  animate={{ opacity: [1, 0.5, 1] }}
                  transition={{ repeat: Infinity, duration: 1.5 }}
                >
                  Creating...
                </motion.span>
              ) : (
                'Plant Seed'
              )}
            </motion.button>
          </motion.div>
        </motion.div>
      </div>
    </AnimatePresence>
  )
}
