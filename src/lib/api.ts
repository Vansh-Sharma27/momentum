import type { User } from './storage'
import type { LifetimeStats, Achievement } from '../store/user-store'

const API_BASE = import.meta.env.VITE_API_URL ? `${import.meta.env.VITE_API_URL}/api` : '/api'

// Helper to get auth headers
function getAuthHeaders(): HeadersInit {
  const token = typeof window !== 'undefined' ? localStorage.getItem('momentum_auth_token') : null
  const headers: HeadersInit = {
    'Content-Type': 'application/json',
  }
  
  if (token) {
    headers['Authorization'] = `Bearer ${token}`
  }
  
  return headers
}

export interface Habit {
  id: string
  name: string
  icon: string
  category: string
  base_sp: number
  difficulty: number
  flow_id: string | null
  is_active: number
  created_at: string
}

export interface Completion {
  id: string
  habit_id: string
  date: string
  status: 'done' | 'light' | 'skipped'
  sp_earned: number
  skip_reason: string | null
  notes: string | null
  created_at: string
}

export interface Stats {
  level: number
  total_sp: number
  sp_to_next_level: number
  level_progress: number
  momentum: number
  current_chain: number
  longest_chain: number
  today_completions: number
  today_total: number
}

export interface HabitWithStatus extends Habit {
  completed_today: boolean
  today_status: 'done' | 'light' | 'skipped' | null
  current_streak: number
}

export interface CreateHabitInput {
  name: string
  icon: string
  category: string
  base_sp: number
  difficulty: number
}

// Calendar types
export interface DayData {
  totalHabits: number
  completedHabits: number
  completionPercentage: number
  habits: Array<{
    id: string
    name: string
    icon: string
    status: 'done' | 'light' | 'skipped' | null
  }>
}

export interface MonthCompletionData {
  days: Record<string, DayData>  // key: "YYYY-MM-DD"
}

export async function fetchHabits(): Promise<HabitWithStatus[]> {
  const res = await fetch(`${API_BASE}/habits`, {
    headers: getAuthHeaders()
  })
  if (!res.ok) throw new Error('Failed to fetch habits')
  return res.json()
}

export async function createHabit(habit: Partial<Habit>): Promise<Habit> {
  const res = await fetch(`${API_BASE}/habits`, {
    method: 'POST',
    headers: getAuthHeaders(),
    body: JSON.stringify(habit)
  })
  if (!res.ok) throw new Error('Failed to create habit')
  return res.json()
}

export async function recordCompletion(
  habitId: string,
  status: 'done' | 'light' | 'skipped',
  skipReason?: string
): Promise<{ completion: Completion; stats: Stats }> {
  const res = await fetch(`${API_BASE}/completions`, {
    method: 'POST',
    headers: getAuthHeaders(),
    body: JSON.stringify({ habit_id: habitId, status, skip_reason: skipReason })
  })
  if (!res.ok) throw new Error('Failed to record completion')
  return res.json()
}

export async function fetchStats(): Promise<Stats> {
  const res = await fetch(`${API_BASE}/stats`, {
    headers: getAuthHeaders()
  })
  if (!res.ok) throw new Error('Failed to fetch stats')
  return res.json()
}

export async function fetchWeekStats(): Promise<{ date: string; completed: number; total: number }[]> {
  const res = await fetch(`${API_BASE}/stats/week`, {
    headers: getAuthHeaders()
  })
  if (!res.ok) throw new Error('Failed to fetch week stats')
  return res.json()
}

export async function deleteHabit(habitId: string): Promise<void> {
  const res = await fetch(`${API_BASE}/habits/${habitId}`, {
    method: 'DELETE',
    headers: getAuthHeaders()
  })
  if (!res.ok) throw new Error('Failed to delete habit')
}

// ===== User Profile API =====

export async function fetchUserProfile(): Promise<User> {
  const res = await fetch(`${API_BASE}/user/profile`, {
    headers: getAuthHeaders()
  })
  if (!res.ok) throw new Error('Failed to fetch user profile')
  return res.json()
}

export async function updateUserProfile(data: Partial<User>): Promise<User> {
  const res = await fetch(`${API_BASE}/user/profile`, {
    method: 'PUT',
    headers: getAuthHeaders(),
    body: JSON.stringify(data)
  })
  if (!res.ok) throw new Error('Failed to update user profile')
  return res.json()
}

export async function fetchLifetimeStats(): Promise<LifetimeStats> {
  const res = await fetch(`${API_BASE}/user/stats/lifetime`, {
    headers: getAuthHeaders()
  })
  if (!res.ok) throw new Error('Failed to fetch lifetime stats')
  return res.json()
}

export async function fetchAchievements(): Promise<Achievement[]> {
  const res = await fetch(`${API_BASE}/user/achievements`, {
    headers: getAuthHeaders()
  })
  if (!res.ok) throw new Error('Failed to fetch achievements')
  return res.json()
}

export async function exportUserData(format: 'json' | 'csv'): Promise<Blob> {
  const res = await fetch(`${API_BASE}/user/export`, {
    method: 'POST',
    headers: getAuthHeaders(),
    body: JSON.stringify({ format })
  })
  if (!res.ok) throw new Error('Failed to export user data')
  return res.blob()
}

export async function changePassword(currentPassword: string, newPassword: string): Promise<void> {
  const res = await fetch(`${API_BASE}/user/password`, {
    method: 'PUT',
    headers: getAuthHeaders(),
    body: JSON.stringify({ currentPassword, newPassword })
  })
  if (!res.ok) {
    const error = await res.json().catch(() => ({ message: 'Failed to change password' }))
    throw new Error(error.message || 'Failed to change password')
  }
}

// ===== Calendar API =====

export async function fetchMonthData(year: number, month: number): Promise<MonthCompletionData> {
  const res = await fetch(`${API_BASE}/calendar/${year}/${month}`, {
    headers: getAuthHeaders()
  })
  if (!res.ok) throw new Error('Failed to fetch month data')
  return res.json()
}

export async function fetchDayData(date: string): Promise<DayData> {
  const res = await fetch(`${API_BASE}/calendar/${date}`, {
    headers: getAuthHeaders()
  })
  if (!res.ok) throw new Error('Failed to fetch day data')
  return res.json()
}

// ===== Coach API =====

export async function fetchCoachMessage(prompt?: string, mood?: string): Promise<string> {
  const res = await fetch(`${API_BASE}/coach/prompt`, {
    method: 'POST',
    headers: getAuthHeaders(),
    body: JSON.stringify({ prompt, mood })
  })
  if (!res.ok) throw new Error('Failed to fetch coach message')
  const data = await res.json()
  return data.message
}
