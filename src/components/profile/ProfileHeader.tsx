// Profile header with avatar and level

import { motion } from 'motion/react'
import type { User } from '../../lib/storage'
import type { LifetimeStats } from '../../store/user-store'

interface ProfileHeaderProps {
  user: User
  stats: LifetimeStats | null
  onEdit: () => void
}

export function ProfileHeader({ user, stats, onEdit }: ProfileHeaderProps) {
  const level = stats?.level || 1
  const xpProgress = stats ? ((stats.totalSP % 1000) / 1000) * 100 : 0
  
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="text-center space-y-4"
    >
      {/* Avatar */}
      <div className="relative inline-block">
        <div className="w-32 h-32 rounded-full bg-gradient-to-br from-primary to-secondary 
                      flex items-center justify-center text-6xl p-1">
          <div className="w-full h-full rounded-full bg-surface flex items-center justify-center">
            {user.avatar || '🌱'}
          </div>
        </div>
        
        {/* Edit button */}
        <button
          onClick={onEdit}
          className="absolute bottom-0 right-0 w-10 h-10 rounded-full bg-primary 
                   text-white flex items-center justify-center shadow-medium
                   hover:scale-110 transition-transform"
          aria-label="Edit profile"
        >
          ✏️
        </button>
      </div>
      
      {/* Name */}
      <div>
        <h1 className="font-display text-3xl font-bold text-text-primary">
          {user.name}
        </h1>
        <p className="text-sm text-text-secondary mt-1">{user.email}</p>
      </div>
      
      {/* Level badge */}
      {stats && (
        <div className="inline-flex items-center gap-3 px-6 py-3 
                      bg-gradient-to-br from-primary/10 to-secondary/10 
                      rounded-2xl border border-primary/20">
          <div className="text-2xl">⭐</div>
          <div className="text-left">
            <p className="text-xs text-text-tertiary font-medium">Level</p>
            <p className="text-2xl font-bold text-primary">{level}</p>
          </div>
        </div>
      )}
      
      {/* XP Bar */}
      {stats && (
        <div className="space-y-1.5">
          <div className="h-2 bg-background rounded-full overflow-hidden">
            <motion.div
              initial={{ width: 0 }}
              animate={{ width: `${xpProgress}%` }}
              transition={{ duration: 1, ease: 'easeOut' }}
              className="h-full bg-gradient-to-r from-primary to-secondary"
            />
          </div>
          <p className="text-xs text-text-tertiary">
            {Math.floor(stats.totalSP % 1000)} / 1000 SP to next level
          </p>
        </div>
      )}
    </motion.div>
  )
}
