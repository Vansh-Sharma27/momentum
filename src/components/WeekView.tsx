import { motion } from 'motion/react'

interface WeekDay {
  date: string
  completed: number
  total: number
}

interface WeekViewProps {
  data: WeekDay[]
  isLoading: boolean
}

export function WeekView({ data, isLoading }: WeekViewProps) {
  if (isLoading) {
    return (
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        className="bg-surface rounded-2xl border border-border p-5"
        style={{ boxShadow: 'var(--shadow-soft)' }}
      >
        <div className="h-5 skeleton-shimmer rounded-lg w-24 mb-4" />
        <div className="flex justify-between gap-2">
          {[...Array(7)].map((_, i) => (
            <div key={i} className="flex-1 flex flex-col items-center gap-2">
              <div className="w-6 h-4 skeleton-shimmer rounded" />
              <div className="w-full h-16 skeleton-shimmer rounded-xl" />
            </div>
          ))}
        </div>
      </motion.div>
    )
  }

  const weekDays = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']
  const today = new Date().toISOString().split('T')[0]

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay: 0.1 }}
      className="bg-surface rounded-2xl border border-border p-5 overflow-hidden"
      style={{ boxShadow: 'var(--shadow-soft)' }}
    >
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-sm font-semibold text-text-muted uppercase tracking-wider">
          This Week
        </h3>
        <span className="text-xs text-text-muted">
          {data.reduce((acc, d) => acc + d.completed, 0)} habits nurtured
        </span>
      </div>

      <div className="flex justify-between gap-2">
        {data.map((day, i) => {
          const progress = day.total > 0 ? day.completed / day.total : 0
          const isToday = day.date === today
          const heightPercent = Math.max(progress * 100, 8)

          return (
            <motion.div
              key={day.date}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 + i * 0.05 }}
              className="flex-1 flex flex-col items-center"
            >
              <span
                className={`text-xs font-medium mb-2 ${
                  isToday ? 'text-primary' : 'text-text-muted'
                }`}
              >
                {weekDays[i]}
              </span>

              {/* Growth bar container */}
              <div className="relative w-full h-20 flex items-end justify-center">
                {/* Background bar */}
                <div className="absolute inset-x-0 bottom-0 h-full bg-border-muted/50 rounded-xl" />

                {/* Progress bar - grows from bottom */}
                <motion.div
                  initial={{ height: 0 }}
                  animate={{ height: `${heightPercent}%` }}
                  transition={{ duration: 0.6, delay: 0.3 + i * 0.05, ease: 'easeOut' }}
                  className={`
                    relative w-full rounded-xl
                    ${progress === 1 ? 'bg-gradient-to-t from-success to-success/70' : ''}
                    ${progress > 0 && progress < 1 ? 'bg-gradient-to-t from-primary to-primary/60' : ''}
                    ${progress === 0 ? 'bg-border' : ''}
                  `}
                  style={{ minHeight: '8%' }}
                >
                  {/* Today indicator ring */}
                  {isToday && (
                    <motion.div
                      className="absolute -inset-0.5 rounded-xl border-2 border-primary"
                      animate={{ opacity: [0.5, 1, 0.5] }}
                      transition={{ repeat: Infinity, duration: 2 }}
                    />
                  )}

                  {/* Plant dot at top of bar */}
                  {progress > 0 && (
                    <motion.div
                      initial={{ scale: 0 }}
                      animate={{ scale: 1 }}
                      transition={{ delay: 0.6 + i * 0.05, type: 'spring' }}
                      className={`
                        absolute -top-1.5 left-1/2 -translate-x-1/2
                        w-3 h-3 rounded-full border-2 border-surface
                        ${progress === 1 ? 'bg-success' : 'bg-primary'}
                      `}
                    />
                  )}
                </motion.div>
              </div>

              {/* Count label */}
              <motion.span
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.5 + i * 0.05 }}
                className={`
                  mt-2 text-xs font-medium tabular-nums
                  ${isToday ? 'text-primary font-semibold' : 'text-text-muted'}
                  ${progress === 1 ? 'text-success' : ''}
                `}
              >
                {day.completed}/{day.total}
              </motion.span>
            </motion.div>
          )
        })}
      </div>
    </motion.div>
  )
}
