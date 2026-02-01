import { supabaseAdmin, DbHabit, DbCompletion } from '../config/supabase.js'
import { AppError } from '../middleware/errorHandler.js'
import { getTodayDate } from '../utils/dates.js'

export interface HabitWithStatus extends DbHabit {
  completed_today: boolean
  today_status: 'done' | 'light' | 'skipped' | null
  current_streak: number
}

export interface CreateHabitInput {
  name: string
  icon?: string
  category?: string
  base_sp?: number
  difficulty?: number
  flow_id?: string | null
}

/**
 * Get all active habits for a user with today's completion status
 */
export async function getHabitsWithStatus(userId: string): Promise<HabitWithStatus[]> {
  const today = getTodayDate()

  // Get all active habits
  const { data: habits, error: habitsError } = await supabaseAdmin
    .from('habits')
    .select('*')
    .eq('user_id', userId)
    .eq('is_active', true)
    .order('created_at', { ascending: true })

  if (habitsError) {
    throw new AppError('Failed to fetch habits', 500, 'FETCH_HABITS_FAILED')
  }

  if (!habits || habits.length === 0) {
    return []
  }

  // Get today's completions for these habits
  const habitIds = habits.map((h) => h.id)
  const { data: completions } = await supabaseAdmin
    .from('completions')
    .select('*')
    .eq('user_id', userId)
    .eq('date', today)
    .in('habit_id', habitIds)

  // Create a map of today's completions
  const completionMap = new Map<string, DbCompletion>()
  if (completions) {
    for (const c of completions) {
      completionMap.set(c.habit_id, c)
    }
  }

  // Calculate streaks for each habit
  const streaks = await calculateHabitStreaks(userId, habitIds)

  // Merge habits with completion status
  return habits.map((habit) => {
    const completion = completionMap.get(habit.id)
    return {
      ...habit,
      completed_today: !!completion,
      today_status: completion?.status || null,
      current_streak: streaks.get(habit.id) || 0,
    }
  })
}

/**
 * Calculate current streak for each habit
 */
async function calculateHabitStreaks(
  userId: string,
  habitIds: string[]
): Promise<Map<string, number>> {
  const streaks = new Map<string, number>()

  // Get completions for the last 60 days for all habits
  const sixtyDaysAgo = new Date()
  sixtyDaysAgo.setDate(sixtyDaysAgo.getDate() - 60)
  const startDate = sixtyDaysAgo.toISOString().split('T')[0]

  const { data: completions } = await supabaseAdmin
    .from('completions')
    .select('habit_id, date, status')
    .eq('user_id', userId)
    .in('habit_id', habitIds)
    .gte('date', startDate)
    .order('date', { ascending: false })

  if (!completions) {
    return streaks
  }

  // Group completions by habit
  const habitCompletions = new Map<string, string[]>()
  for (const c of completions) {
    if (c.status === 'done' || c.status === 'light') {
      const dates = habitCompletions.get(c.habit_id) || []
      dates.push(c.date)
      habitCompletions.set(c.habit_id, dates)
    }
  }

  // Calculate streak for each habit
  const today = new Date()
  today.setHours(0, 0, 0, 0)

  for (const habitId of habitIds) {
    const dates = habitCompletions.get(habitId) || []
    if (dates.length === 0) {
      streaks.set(habitId, 0)
      continue
    }

    // Sort dates descending
    const sortedDates = dates.sort((a, b) => new Date(b).getTime() - new Date(a).getTime())

    // Check if most recent is today or yesterday
    const mostRecent = new Date(sortedDates[0])
    const daysSince = Math.floor(
      (today.getTime() - mostRecent.getTime()) / (1000 * 60 * 60 * 24)
    )

    if (daysSince > 1) {
      streaks.set(habitId, 0)
      continue
    }

    // Count consecutive days
    let streak = 1
    for (let i = 1; i < sortedDates.length; i++) {
      const prev = new Date(sortedDates[i - 1])
      const curr = new Date(sortedDates[i])
      const diff = Math.floor((prev.getTime() - curr.getTime()) / (1000 * 60 * 60 * 24))
      if (diff === 1) {
        streak++
      } else {
        break
      }
    }

    streaks.set(habitId, streak)
  }

  return streaks
}

/**
 * Create a new habit
 */
export async function createHabit(
  userId: string,
  input: CreateHabitInput
): Promise<DbHabit> {
  const { data, error } = await supabaseAdmin
    .from('habits')
    .insert({
      user_id: userId,
      name: input.name,
      icon: input.icon || '✓',
      category: input.category || 'general',
      base_sp: input.base_sp || 25,
      difficulty: input.difficulty || 1,
      flow_id: input.flow_id || null,
    })
    .select()
    .single()

  if (error) {
    throw new AppError('Failed to create habit', 500, 'CREATE_HABIT_FAILED')
  }

  return data
}

/**
 * Update an existing habit
 */
export async function updateHabit(
  userId: string,
  habitId: string,
  updates: Partial<CreateHabitInput>
): Promise<DbHabit> {
  // First verify ownership
  const { data: existing, error: fetchError } = await supabaseAdmin
    .from('habits')
    .select('*')
    .eq('id', habitId)
    .eq('user_id', userId)
    .single()

  if (fetchError || !existing) {
    throw new AppError('Habit not found', 404, 'HABIT_NOT_FOUND')
  }

  const { data, error } = await supabaseAdmin
    .from('habits')
    .update({
      name: updates.name ?? existing.name,
      icon: updates.icon ?? existing.icon,
      category: updates.category ?? existing.category,
      base_sp: updates.base_sp ?? existing.base_sp,
      difficulty: updates.difficulty ?? existing.difficulty,
      flow_id: updates.flow_id !== undefined ? updates.flow_id : existing.flow_id,
    })
    .eq('id', habitId)
    .eq('user_id', userId)
    .select()
    .single()

  if (error) {
    throw new AppError('Failed to update habit', 500, 'UPDATE_HABIT_FAILED')
  }

  return data
}

/**
 * Soft delete a habit (set is_active to false)
 */
export async function deleteHabit(userId: string, habitId: string): Promise<void> {
  const { error } = await supabaseAdmin
    .from('habits')
    .update({ is_active: false })
    .eq('id', habitId)
    .eq('user_id', userId)

  if (error) {
    throw new AppError('Failed to delete habit', 500, 'DELETE_HABIT_FAILED')
  }
}

/**
 * Get a single habit by ID
 */
export async function getHabitById(
  userId: string,
  habitId: string
): Promise<DbHabit | null> {
  const { data, error } = await supabaseAdmin
    .from('habits')
    .select('*')
    .eq('id', habitId)
    .eq('user_id', userId)
    .single()

  if (error) {
    return null
  }

  return data
}

/**
 * Get the count of habits for a user
 */
export async function getHabitCount(userId: string): Promise<number> {
  const { count, error } = await supabaseAdmin
    .from('habits')
    .select('*', { count: 'exact', head: true })
    .eq('user_id', userId)
    .eq('is_active', true)

  if (error) {
    return 0
  }

  return count || 0
}
