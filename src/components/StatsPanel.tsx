import { motion } from 'motion/react'
import { Flame, Waves, TrendingUp, Sparkles } from 'lucide-react'
import type { Stats } from '../lib/api'

interface StatsPanelProps {
  stats: Stats | null
  isLoading: boolean
}

export function StatsPanel({ stats, isLoading }: StatsPanelProps) {
  if (isLoading || !stats) {
    return (
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        className="bg-surface rounded-3xl p-6 border border-border"
        style={{ boxShadow: 'var(--shadow-medium)' }}
      >
        <div className="flex items-center gap-4 mb-6">
          <div className="w-16 h-16 rounded-2xl skeleton-shimmer" />
          <div className="flex-1">
            <div className="h-6 skeleton-shimmer rounded-lg w-32 mb-2" />
            <div className="h-4 skeleton-shimmer rounded-lg w-24" />
          </div>
          <div className="text-right">
            <div className="h-4 skeleton-shimmer rounded-lg w-16 mb-2" />
            <div className="h-6 skeleton-shimmer rounded-lg w-20" />
          </div>
        </div>
        <div className="h-3 skeleton-shimmer rounded-full w-full mb-6" />
        <div className="grid grid-cols-3 gap-4">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-24 skeleton-shimmer rounded-2xl" />
          ))}
        </div>
      </motion.div>
    )
  }

  const levelNames = [
    'Seedling',
    'Sprout',
    'Sapling',
    'Gardener',
    'Cultivator',
    'Grower',
    'Nurturer',
    'Botanist',
    'Arborist',
    'Guardian',
    'Sage',
    'Elder',
    'Master',
    'Luminary',
    'Transcendent',
  ]
  const levelName = levelNames[Math.min(stats.level - 1, levelNames.length - 1)]

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
      className="bg-surface rounded-3xl p-6 border border-border overflow-hidden relative"
      style={{ boxShadow: 'var(--shadow-medium)' }}
    >
      {/* Subtle gradient overlay */}
      <div className="absolute inset-0 bg-gradient-to-br from-primary/[0.02] via-transparent to-secondary/[0.02] pointer-events-none" />

      <div className="relative">
        {/* Level and SP header */}
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-4">
            <motion.div
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ type: 'spring', stiffness: 200, delay: 0.1 }}
              className="w-16 h-16 rounded-2xl bg-gradient-to-br from-primary to-secondary flex items-center justify-center relative"
              style={{ boxShadow: 'var(--shadow-glow)' }}
            >
              <span className="text-2xl font-bold text-white font-display">
                {stats.level}
              </span>
              <motion.div
                className="absolute -top-1 -right-1"
                animate={{ rotate: [0, 15, -15, 0] }}
                transition={{ repeat: Infinity, duration: 3, ease: 'easeInOut' }}
              >
                <Sparkles className="w-5 h-5 text-accent" />
              </motion.div>
            </motion.div>

            <div>
              <motion.p
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.2 }}
                className="text-sm text-text-muted font-medium"
              >
                Level {stats.level}
              </motion.p>
              <motion.p
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.3 }}
                className="text-xl font-bold text-text font-display"
              >
                {levelName}
              </motion.p>
            </div>
          </div>

          <motion.div
            initial={{ opacity: 0, x: 10 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.3 }}
            className="text-right"
          >
            <p className="text-sm text-text-muted font-medium">Total SP</p>
            <p className="text-2xl font-bold text-primary tabular-nums">
              {stats.total_sp.toLocaleString()}
            </p>
          </motion.div>
        </div>

        {/* Progress bar */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.4 }}
          className="mb-6"
        >
          <div className="flex justify-between items-center text-xs mb-2">
            <span className="text-text-muted font-medium">
              Progress to Level {stats.level + 1}
            </span>
            <span className="text-primary font-semibold">
              {Math.round(stats.level_progress * 100)}%
            </span>
          </div>

          <div className="relative w-full h-3 bg-border-muted rounded-full overflow-hidden">
            <motion.div
              initial={{ width: 0 }}
              animate={{ width: `${stats.level_progress * 100}%` }}
              transition={{ duration: 0.8, delay: 0.5, ease: 'easeOut' }}
              className="absolute inset-y-0 left-0 bg-gradient-to-r from-primary via-secondary to-primary rounded-full"
              style={{
                backgroundSize: '200% 100%',
                animation: 'shimmer 2s linear infinite',
              }}
            />
          </div>

          <p className="text-xs text-text-muted mt-2">
            <span className="font-semibold text-text">{stats.sp_to_next_level}</span> SP to next level
          </p>
        </motion.div>

        {/* Stats grid */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.6 }}
          className="grid grid-cols-3 gap-3"
        >
          <StatCard
            icon={<Waves className="w-5 h-5" />}
            label="Momentum"
            value={stats.momentum}
            color="primary"
            description="Never decreases"
          />
          <StatCard
            icon={<Flame className="w-5 h-5" />}
            label="Chain"
            value={stats.current_chain}
            suffix="d"
            color="accent"
            description={`Best: ${stats.longest_chain}d`}
          />
          <StatCard
            icon={<TrendingUp className="w-5 h-5" />}
            label="Today"
            value={stats.today_completions}
            suffix={`/${stats.today_total}`}
            color="success"
            description="Habits done"
          />
        </motion.div>
      </div>
    </motion.div>
  )
}

interface StatCardProps {
  icon: React.ReactNode
  label: string
  value: number
  suffix?: string
  color: 'primary' | 'accent' | 'success'
  description: string
}

function StatCard({ icon, label, value, suffix, color, description }: StatCardProps) {
  const colorClasses = {
    primary: {
      bg: 'bg-primary/10',
      text: 'text-primary',
      icon: 'bg-primary/20 text-primary',
    },
    accent: {
      bg: 'bg-accent/10',
      text: 'text-accent',
      icon: 'bg-accent/20 text-accent',
    },
    success: {
      bg: 'bg-success/10',
      text: 'text-success',
      icon: 'bg-success/20 text-success',
    },
  }

  const c = colorClasses[color]

  return (
    <motion.div
      whileHover={{ scale: 1.02, y: -2 }}
      transition={{ duration: 0.2 }}
      className={`${c.bg} rounded-2xl p-4 cursor-default`}
    >
      <div className={`w-9 h-9 rounded-xl ${c.icon} flex items-center justify-center mb-3`}>
        {icon}
      </div>
      <p className="text-xs text-text-muted font-medium mb-1">{label}</p>
      <p className={`text-xl font-bold ${c.text} tabular-nums`}>
        {value}
        {suffix && <span className="text-sm font-medium opacity-70">{suffix}</span>}
      </p>
      <p className="text-[10px] text-text-muted mt-1 opacity-70">{description}</p>
    </motion.div>
  )
}
