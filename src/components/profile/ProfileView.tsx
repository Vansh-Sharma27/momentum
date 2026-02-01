// Main profile view container

import { motion } from 'motion/react'
import { ProfileHeader } from './ProfileHeader'
import { ProfileStats } from './ProfileStats'
import { AchievementBadges } from './AchievementBadges'
import { AccountSettings } from './AccountSettings'
import { ExportDataButton } from './ExportDataButton'
import { ProfileEditModal } from './ProfileEditModal'
import { useUserStore } from '../../store/user-store'
import type { User } from '../../lib/storage'
import type { LifetimeStats, Achievement } from '../../store/user-store'

interface ProfileViewProps {
  user: User
  stats: LifetimeStats | null
  achievements: Achievement[]
}

export function ProfileView({ user, stats, achievements }: ProfileViewProps) {
  const { profileEditModalOpen, openProfileEditModal, closeProfileEditModal } = useUserStore()
  
  return (
    <>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        className="max-w-xl mx-auto px-5 pb-12 space-y-8"
      >
        {/* Header */}
        <ProfileHeader 
          user={user} 
          stats={stats} 
          onEdit={openProfileEditModal}
        />
        
        {/* Stats Grid */}
        {stats && <ProfileStats stats={stats} />}
        
        {/* Achievements */}
        {achievements.length > 0 && (
          <AchievementBadges achievements={achievements} />
        )}
        
        {/* Account Settings */}
        <AccountSettings />
        
        {/* Export Data */}
        <ExportDataButton />
      </motion.div>
      
      {/* Edit Modal */}
      <ProfileEditModal 
        isOpen={profileEditModalOpen} 
        onClose={closeProfileEditModal}
      />
    </>
  )
}
