// User profile state management

import { create } from 'zustand'
import type { User } from '../lib/storage'

export interface LifetimeStats {
  totalSP: number
  level: number
  habitsCreated: number
  habitsCompleted: number
  longestStreak: number
  currentStreak: number
  daysActive: number
  completionRate: number
}

export interface Achievement {
  id: string
  name: string
  description: string
  icon: string
  unlockedAt: string | null
  progress: number  // 0-1
  requirement: number
  category: 'streak' | 'completion' | 'milestone' | 'special'
}

interface UserState {
  // State
  user: User | null
  lifetimeStats: LifetimeStats | null
  achievements: Achievement[]
  profileEditModalOpen: boolean
  
  // Actions
  setUser: (user: User | null) => void
  setLifetimeStats: (stats: LifetimeStats | null) => void
  setAchievements: (achievements: Achievement[]) => void
  openProfileEditModal: () => void
  closeProfileEditModal: () => void
}

export const useUserStore = create<UserState>((set) => ({
  // Initial state
  user: null,
  lifetimeStats: null,
  achievements: [],
  profileEditModalOpen: false,
  
  // Actions
  setUser: (user) => set({ user }),
  
  setLifetimeStats: (stats) => set({ lifetimeStats: stats }),
  
  setAchievements: (achievements) => set({ achievements }),
  
  openProfileEditModal: () => set({ profileEditModalOpen: true }),
  
  closeProfileEditModal: () => set({ profileEditModalOpen: false }),
}))
