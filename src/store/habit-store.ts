import { create } from 'zustand'
import type { HabitWithStatus, Stats, MonthCompletionData } from '../lib/api'

interface HabitStore {
  habits: HabitWithStatus[]
  stats: Stats | null
  isLoading: boolean
  error: string | null
  skipModalHabit: HabitWithStatus | null
  completeModalHabit: HabitWithStatus | null
  addHabitModalOpen: boolean
  deleteModalHabit: HabitWithStatus | null
  celebrationSP: number | null
  
  // Calendar state
  monthData: Record<string, MonthCompletionData>  // key: "YYYY-MM"
  selectedDate: string | null
  currentViewMonth: { year: number; month: number }
  dayDetailModalOpen: boolean
  
  setHabits: (habits: HabitWithStatus[]) => void
  setStats: (stats: Stats) => void
  setLoading: (loading: boolean) => void
  setError: (error: string | null) => void
  openSkipModal: (habit: HabitWithStatus) => void
  closeSkipModal: () => void
  openCompleteModal: (habit: HabitWithStatus) => void
  closeCompleteModal: () => void
  openAddHabitModal: () => void
  closeAddHabitModal: () => void
  openDeleteModal: (habit: HabitWithStatus) => void
  closeDeleteModal: () => void
  markHabitCompleted: (habitId: string, status: 'done' | 'light' | 'skipped') => void
  addHabit: (habit: HabitWithStatus) => void
  removeHabit: (habitId: string) => void
  showCelebration: (sp: number) => void
  hideCelebration: () => void
  
  // Calendar actions
  setMonthData: (month: string, data: MonthCompletionData) => void
  setSelectedDate: (date: string | null) => void
  setCurrentViewMonth: (year: number, month: number) => void
  openDayDetailModal: () => void
  closeDayDetailModal: () => void
}

export const useHabitStore = create<HabitStore>((set) => ({
  habits: [],
  stats: null,
  isLoading: false,
  error: null,
  skipModalHabit: null,
  completeModalHabit: null,
  addHabitModalOpen: false,
  deleteModalHabit: null,
  celebrationSP: null,
  
  // Calendar initial state
  monthData: {},
  selectedDate: null,
  currentViewMonth: { year: new Date().getFullYear(), month: new Date().getMonth() + 1 },
  dayDetailModalOpen: false,
  
  setHabits: (habits) => set({ habits }),
  setStats: (stats) => set({ stats }),
  setLoading: (isLoading) => set({ isLoading }),
  setError: (error) => set({ error }),
  openSkipModal: (habit) => set({ skipModalHabit: habit }),
  closeSkipModal: () => set({ skipModalHabit: null }),
  openCompleteModal: (habit) => set({ completeModalHabit: habit }),
  closeCompleteModal: () => set({ completeModalHabit: null }),
  openAddHabitModal: () => set({ addHabitModalOpen: true }),
  closeAddHabitModal: () => set({ addHabitModalOpen: false }),
  openDeleteModal: (habit) => set({ deleteModalHabit: habit }),
  closeDeleteModal: () => set({ deleteModalHabit: null }),
  markHabitCompleted: (habitId, status) => set((state) => ({
    habits: state.habits.map(h => 
      h.id === habitId ? { ...h, completed_today: true, today_status: status } : h
    )
  })),
  addHabit: (habit) => set((state) => ({
    habits: [...state.habits, habit]
  })),
  removeHabit: (habitId) => set((state) => ({
    habits: state.habits.filter(h => h.id !== habitId)
  })),
  showCelebration: (sp) => set({ celebrationSP: sp }),
  hideCelebration: () => set({ celebrationSP: null }),
  
  // Calendar actions
  setMonthData: (month, data) => set((state) => ({
    monthData: { ...state.monthData, [month]: data }
  })),
  setSelectedDate: (date) => set({ selectedDate: date }),
  setCurrentViewMonth: (year, month) => set({ currentViewMonth: { year, month } }),
  openDayDetailModal: () => set({ dayDetailModalOpen: true }),
  closeDayDetailModal: () => set({ dayDetailModalOpen: false, selectedDate: null }),
}))
