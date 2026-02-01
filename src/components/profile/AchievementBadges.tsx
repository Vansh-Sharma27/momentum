// Achievement badges display

import { motion } from 'motion/react'
import type { Achievement } from '../../store/user-store'

interface AchievementBadgesProps {
  achievements: Achievement[]
}

export function AchievementBadges({ achievements }: AchievementBadgesProps) {
  return (
    <div className="space-y-4">
      <h2 className="text-xl font-display font-bold text-text-primary">Achievements</h2>
      
      <div className="relative">
        <div className="flex gap-4 overflow-x-auto pb-4 -mx-5 px-5 
                      scrollbar-thin scrollbar-thumb-primary/20 scrollbar-track-transparent">
          {achievements.map((achievement, index) => {
            const isUnlocked = achievement.unlockedAt !== null
            const progressPercent = achievement.progress * 100
            
            return (
              <motion.div
                key={achievement.id}
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: index * 0.05 }}
                className={`
                  flex-shrink-0 w-32 p-4 rounded-2xl border-2 text-center
                  transition-all duration-300
                  ${isUnlocked 
                    ? 'bg-surface border-primary shadow-soft' 
                    : 'bg-background border-border grayscale opacity-60'
                  }
                `}
              >
                {/* Icon with progress ring */}
                <div className="relative inline-block mb-3">
                  <svg className="w-20 h-20 -rotate-90" viewBox="0 0 80 80">
                    {/* Background circle */}
                    <circle
                      cx="40"
                      cy="40"
                      r="36"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="4"
                      className="text-border"
                    />
                    {/* Progress circle */}
                    {!isUnlocked && (
                      <motion.circle
                        cx="40"
                        cy="40"
                        r="36"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="4"
                        strokeLinecap="round"
                        className="text-primary"
                        initial={{ strokeDashoffset: 226 }}
                        animate={{ strokeDashoffset: 226 - (226 * achievement.progress) }}
                        style={{ strokeDasharray: 226 }}
                      />
                    )}
                  </svg>
                  <div className="absolute inset-0 flex items-center justify-center text-4xl">
                    {achievement.icon}
                  </div>
                </div>
                
                {/* Name */}
                <h3 className="font-semibold text-sm text-text-primary mb-1">
                  {achievement.name}
                </h3>
                
                {/* Progress or unlock date */}
                {isUnlocked ? (
                  <p className="text-xs text-success">
                    ✓ Unlocked
                  </p>
                ) : (
                  <p className="text-xs text-text-tertiary">
                    {Math.round(progressPercent)}% complete
                  </p>
                )}
              </motion.div>
            )
          })}
        </div>
      </div>
    </div>
  )
}
