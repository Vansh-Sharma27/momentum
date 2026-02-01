import { motion, AnimatePresence } from 'motion/react'
import { Check, Zap, ArrowRight, Clock, Trash2 } from 'lucide-react'
import type { HabitWithStatus } from '../lib/api'
import { PlantGrowth, getPlantStage } from './PlantGrowth'

interface HabitCardProps {
  habit: HabitWithStatus
  onDone: () => void
  onLight: () => void
  onSkip: () => void
  onDelete?: () => void
  disabled?: boolean
}

const stageLabels = {
  seedling: 'Seedling',
  sprout: 'Sprouting',
  tree: 'Growing',
  flowering: 'Flourishing',
}

export function HabitCard({ habit, onDone, onLight, onSkip, onDelete, disabled }: HabitCardProps) {
  const isCompleted = habit.completed_today
  const streak = habit.current_streak ?? 0
  const stage = getPlantStage(streak)
  const isPaused = !isCompleted && streak === 0

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      transition={{ duration: 0.3, ease: 'easeOut' }}
      className={`
        group rounded-2xl border transition-all duration-200 cursor-pointer
        ${isCompleted
          ? 'bg-success-bg/40 border-success/20'
          : 'bg-surface border-border hover:border-primary/40 hover:shadow-[var(--shadow-medium)]'
        }
      `}
      style={{
        boxShadow: isCompleted ? 'none' : 'var(--shadow-soft)',
      }}
    >
      <div className="p-5">
        <div className="flex items-start gap-4">
          {/* Plant visualization */}
          <motion.div
            className={`
              relative w-14 h-14 rounded-xl flex items-center justify-center shrink-0
              ${isCompleted ? 'bg-success/10' : 'bg-primary/5'}
            `}
            whileHover={{ scale: 1.05 }}
            transition={{ duration: 0.2 }}
          >
            <PlantGrowth
              streak={streak}
              paused={isPaused}
              size="md"
            />

            {/* Stage indicator badge */}
            {streak > 0 && (
              <motion.div
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                className="absolute -bottom-1 -right-1 px-1.5 py-0.5 bg-surface border border-border rounded-full"
              >
                <span className="text-[10px] font-medium text-text-muted">
                  {streak}d
                </span>
              </motion.div>
            )}
          </motion.div>

          {/* Content */}
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 mb-1">
              <h3 className={`
                font-semibold text-base leading-tight
                ${isCompleted ? 'text-text-muted line-through' : 'text-text'}
              `}>
                {habit.name}
              </h3>

              <AnimatePresence>
                {isCompleted && habit.today_status && (
                  <motion.span
                    initial={{ scale: 0, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    exit={{ scale: 0, opacity: 0 }}
                    className={`
                      inline-flex items-center gap-1 text-xs px-2 py-0.5 rounded-full font-medium
                      ${habit.today_status === 'done' ? 'bg-success/15 text-success' : ''}
                      ${habit.today_status === 'light' ? 'bg-primary/15 text-primary' : ''}
                      ${habit.today_status === 'skipped' ? 'bg-skip-bg text-skip' : ''}
                    `}
                  >
                    {habit.today_status === 'done' && <Check className="w-3 h-3" />}
                    {habit.today_status === 'light' && <Zap className="w-3 h-3" />}
                    {habit.today_status === 'skipped' && <Clock className="w-3 h-3" />}
                    {habit.today_status}
                  </motion.span>
                )}
              </AnimatePresence>
            </div>

            <div className="flex items-center gap-3">
              <span className="text-xs text-text-muted capitalize font-medium">
                {habit.category}
              </span>
              <span className="w-1 h-1 rounded-full bg-border" />
              <span className="text-xs font-semibold text-primary">
                +{habit.base_sp} SP
              </span>
              {streak > 0 && (
                <>
                  <span className="w-1 h-1 rounded-full bg-border" />
                  <span className="text-xs text-text-muted">
                    {stageLabels[stage]}
                  </span>
                </>
              )}
            </div>
          </div>

          {/* Action buttons */}
          <AnimatePresence>
            {!isCompleted && (
              <motion.div
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 20 }}
                className="flex gap-2 shrink-0"
              >
                <ActionButton
                  onClick={onDone}
                  disabled={disabled}
                  variant="done"
                  title="Complete"
                >
                  <Check className="w-4 h-4" />
                </ActionButton>
                <ActionButton
                  onClick={onLight}
                  disabled={disabled}
                  variant="light"
                  title="Light version (50%)"
                >
                  <Zap className="w-4 h-4" />
                </ActionButton>
                <ActionButton
                  onClick={onSkip}
                  disabled={disabled}
                  variant="skip"
                  title="Skip mindfully"
                >
                  <ArrowRight className="w-4 h-4" />
                </ActionButton>
                {onDelete && (
                  <motion.button
                    onClick={(e) => {
                      e.stopPropagation()
                      onDelete()
                    }}
                    disabled={disabled}
                    whileHover={{ scale: 1.1 }}
                    whileTap={{ scale: 0.95 }}
                    className="w-8 h-8 rounded-lg flex items-center justify-center text-text-muted hover:text-red-500 hover:bg-red-500/10 transition-colors cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
                    title="Delete habit"
                    aria-label="Delete habit"
                  >
                    <Trash2 className="w-4 h-4" />
                  </motion.button>
                )}
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </motion.div>
  )
}

interface ActionButtonProps {
  onClick: () => void
  disabled?: boolean
  variant: 'done' | 'light' | 'skip'
  title: string
  children: React.ReactNode
}

function ActionButton({ onClick, disabled, variant, title, children }: ActionButtonProps) {
  const variants = {
    done: {
      base: 'bg-success/10 text-success',
      hover: 'hover:bg-success hover:text-white hover:shadow-lg hover:shadow-success/20',
    },
    light: {
      base: 'bg-primary/10 text-primary',
      hover: 'hover:bg-primary hover:text-white hover:shadow-lg hover:shadow-primary/20',
    },
    skip: {
      base: 'bg-skip-bg text-skip',
      hover: 'hover:bg-skip hover:text-white hover:shadow-lg hover:shadow-skip/20',
    },
  }

  const v = variants[variant]

  return (
    <motion.button
      onClick={onClick}
      disabled={disabled}
      title={title}
      whileHover={{ scale: 1.08 }}
      whileTap={{ scale: 0.95 }}
      className={`
        w-10 h-10 rounded-xl flex items-center justify-center cursor-pointer
        transition-colors duration-200
        disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:scale-100
        ${v.base} ${v.hover}
      `}
    >
      {children}
    </motion.button>
  )
}
