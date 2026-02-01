// Profile stats grid

import { motion } from 'motion/react'
import { TrendingUp, Target, Flame, Award } from 'lucide-react'
import type { LifetimeStats } from '../../store/user-store'

interface ProfileStatsProps {
  stats: LifetimeStats
}

export function ProfileStats({ stats }: ProfileStatsProps) {
  const statCards = [
    {
      icon: <TrendingUp className="w-5 h-5" />,
      label: 'Total SP',
      value: stats.totalSP.toLocaleString(),
      color: 'from-primary to-secondary'
    },
    {
      icon: <Target className="w-5 h-5" />,
      label: 'Completed',
      value: stats.habitsCompleted.toLocaleString(),
      color: 'from-green-500 to-emerald-500'
    },
    {
      icon: <Flame className="w-5 h-5" />,
      label: 'Longest Streak',
      value: `${stats.longestStreak} days`,
      color: 'from-orange-500 to-red-500'
    },
    {
      icon: <Award className="w-5 h-5" />,
      label: 'Completion Rate',
      value: `${Math.round(stats.completionRate * 100)}%`,
      color: 'from-purple-500 to-pink-500'
    }
  ]
  
  return (
    <div className="grid grid-cols-2 gap-4">
      {statCards.map((stat, index) => (
        <motion.div
          key={stat.label}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: index * 0.1 }}
          className="bg-surface rounded-2xl p-4 border border-border hover:shadow-medium transition-shadow"
        >
          <div className={`inline-flex p-2 rounded-lg bg-gradient-to-br ${stat.color} mb-3`}>
            <div className="text-white">
              {stat.icon}
            </div>
          </div>
          <p className="text-xs text-text-tertiary font-medium mb-1">{stat.label}</p>
          <p className="text-2xl font-bold text-text-primary">{stat.value}</p>
        </motion.div>
      ))}
    </div>
  )
}
