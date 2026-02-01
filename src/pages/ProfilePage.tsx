// Profile page with data fetching

import { useEffect, useState } from 'react'
import { motion } from 'motion/react'
import { ProfileView } from '../components/profile/ProfileView'
import { useUserStore } from '../store/user-store'
import { useAuthStore } from '../store/auth-store'
import { fetchUserProfile, fetchLifetimeStats, fetchAchievements } from '../lib/api'
import type { LifetimeStats, Achievement } from '../store/user-store'

// Demo data generator
function generateDemoStats(): LifetimeStats {
  return {
    totalSP: 2847,
    level: 12,
    habitsCreated: 24,
    habitsCompleted: 186,
    longestStreak: 21,
    currentStreak: 7,
    daysActive: 45,
    completionRate: 0.78
  }
}

function generateDemoAchievements(): Achievement[] {
  return [
    {
      id: '1',
      name: 'First Steps',
      description: 'Complete your first habit',
      icon: '👣',
      unlockedAt: new Date().toISOString(),
      progress: 1,
      requirement: 1,
      category: 'milestone'
    },
    {
      id: '2',
      name: 'Week Warrior',
      description: 'Maintain a 7-day streak',
      icon: '⚔️',
      unlockedAt: new Date().toISOString(),
      progress: 1,
      requirement: 7,
      category: 'streak'
    },
    {
      id: '3',
      name: 'Century Club',
      description: 'Complete 100 habits',
      icon: '💯',
      unlockedAt: null,
      progress: 0.86,
      requirement: 100,
      category: 'completion'
    },
    {
      id: '4',
      name: 'Month Master',
      description: 'Maintain a 30-day streak',
      icon: '📅',
      unlockedAt: null,
      progress: 0.7,
      requirement: 30,
      category: 'streak'
    },
    {
      id: '5',
      name: 'Level Up',
      description: 'Reach level 10',
      icon: '⭐',
      unlockedAt: new Date().toISOString(),
      progress: 1,
      requirement: 10,
      category: 'milestone'
    },
  ]
}

export default function ProfilePage() {
  const { user: authUser } = useAuthStore()
  const { setUser, setLifetimeStats, setAchievements } = useUserStore()
  const [loading, setLoading] = useState(true)
  const [useDemoMode, setUseDemoMode] = useState(false)
  const [profileData, setProfileData] = useState<{
    user: typeof authUser
    stats: LifetimeStats | null
    achievements: Achievement[]
  }>({
    user: authUser,
    stats: null,
    achievements: []
  })
  
  useEffect(() => {
    async function loadProfile() {
      setLoading(true)
      try {
        // Try to fetch from backend
        const [userData, statsData, achievementsData] = await Promise.all([
          fetchUserProfile(),
          fetchLifetimeStats(),
          fetchAchievements(),
        ])
        
        setUser(userData)
        setLifetimeStats(statsData)
        setAchievements(achievementsData)
        
        setProfileData({
          user: userData,
          stats: statsData,
          achievements: achievementsData
        })
        setUseDemoMode(false)
      } catch (error) {
        // Backend not available or demo mode - use generated data
        const demoStats = generateDemoStats()
        const demoAchievements = generateDemoAchievements()
        
        setLifetimeStats(demoStats)
        setAchievements(demoAchievements)
        
        setProfileData({
          user: authUser,
          stats: demoStats,
          achievements: demoAchievements
        })
        setUseDemoMode(true)
      } finally {
        setLoading(false)
      }
    }
    
    loadProfile()
  }, [authUser, setUser, setLifetimeStats, setAchievements])
  
  if (loading) {
    return (
      <div className="max-w-xl mx-auto px-5 py-12 flex items-center justify-center">
        <div className="text-center space-y-4">
          <div className="w-12 h-12 border-4 border-primary border-t-transparent 
                        rounded-full animate-spin mx-auto" />
          <p className="text-text-secondary">Loading profile...</p>
        </div>
      </div>
    )
  }
  
  if (!profileData.user) {
    return (
      <div className="max-w-xl mx-auto px-5 py-12 text-center">
        <p className="text-text-secondary">Please log in to view your profile</p>
      </div>
    )
  }
  
  return (
    <>
      {useDemoMode && (
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="max-w-xl mx-auto px-5 pt-5"
        >
          <div className="px-4 py-3 bg-warning-bg/50 border border-warning/20 rounded-2xl">
            <p className="text-sm text-warning font-semibold">Demo Mode</p>
            <p className="text-xs text-text-muted mt-0.5">
              Profile data is simulated. Connect to backend for real stats.
            </p>
          </div>
        </motion.div>
      )}
      
      <ProfileView
        user={profileData.user}
        stats={profileData.stats}
        achievements={profileData.achievements}
      />
    </>
  )
}
