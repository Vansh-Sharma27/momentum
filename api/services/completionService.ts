import { supabaseAdmin, DbCompletion, DbHabit } from '../config/supabase.js'
import { AppError } from '../middleware/errorHandler.js'
import { calculateSP } from '../utils/calculations.js'
import { getTodayDate } from '../utils/dates.js'
import * as statsService from './statsService.js'

export interface CompletionInput {
  habit_id: string
  status: 'done' | 'light' | 'skipped'
  skip_reason?: string
  notes?: string
  date?: string
}

export interface CompletionResult {
  completion: DbCompletion
  stats: statsService.Stats
}

/**
 * Record a habit completion
 */
export async function recordCompletion(
  userId: string,
  input: CompletionInput
): Promise<CompletionResult> {
  const date = input.date || getTodayDate()

  // Verify the habit exists and belongs to user
  const { data: habit, error: habitError } = await supabaseAdmin
    .from('habits')
    .select('*')
    .eq('id', input.habit_id)
    .eq('user_id', userId)
    .single()

  if (habitError || !habit) {
    throw new AppError('Habit not found', 404, 'HABIT_NOT_FOUND')
  }

  // Calculate SP earned
  const spEarned = calculateSP(
    input.status,
    (habit as DbHabit).base_sp,
    (habit as DbHabit).difficulty
  )

  // Check if completion already exists for this habit and date
  const { data: existing } = await supabaseAdmin
    .from('completions')
    .select('id')
    .eq('habit_id', input.habit_id)
    .eq('date', date)
    .single()

  let completion: DbCompletion

  if (existing) {
    // Update existing completion
    const { data, error } = await supabaseAdmin
      .from('completions')
      .update({
        status: input.status,
        sp_earned: spEarned,
        skip_reason: input.skip_reason || null,
        notes: input.notes || null,
      })
      .eq('id', existing.id)
      .select()
      .single()

    if (error) {
      throw new AppError('Failed to update completion', 500, 'COMPLETION_UPDATE_FAILED')
    }

    completion = data
  } else {
    // Create new completion
    const { data, error } = await supabaseAdmin
      .from('completions')
      .insert({
        habit_id: input.habit_id,
        user_id: userId,
        date,
        status: input.status,
        sp_earned: spEarned,
        skip_reason: input.skip_reason || null,
        notes: input.notes || null,
      })
      .select()
      .single()

    if (error) {
      throw new AppError('Failed to record completion', 500, 'COMPLETION_CREATE_FAILED')
    }

    completion = data
  }

  // Update user stats
  const stats = await statsService.updateStatsAfterCompletion(userId, spEarned)

  return { completion, stats }
}

/**
 * Get completions for a specific date
 */
export async function getCompletionsByDate(
  userId: string,
  date: string
): Promise<DbCompletion[]> {
  const { data, error } = await supabaseAdmin
    .from('completions')
    .select('*')
    .eq('user_id', userId)
    .eq('date', date)

  if (error) {
    throw new AppError('Failed to fetch completions', 500, 'FETCH_COMPLETIONS_FAILED')
  }

  return data || []
}

/**
 * Get completions for a date range
 */
export async function getCompletionsInRange(
  userId: string,
  startDate: string,
  endDate: string
): Promise<DbCompletion[]> {
  const { data, error } = await supabaseAdmin
    .from('completions')
    .select('*')
    .eq('user_id', userId)
    .gte('date', startDate)
    .lte('date', endDate)
    .order('date', { ascending: true })

  if (error) {
    throw new AppError('Failed to fetch completions', 500, 'FETCH_COMPLETIONS_FAILED')
  }

  return data || []
}

/**
 * Delete a completion
 */
export async function deleteCompletion(
  userId: string,
  completionId: string
): Promise<void> {
  const { error } = await supabaseAdmin
    .from('completions')
    .delete()
    .eq('id', completionId)
    .eq('user_id', userId)

  if (error) {
    throw new AppError('Failed to delete completion', 500, 'DELETE_COMPLETION_FAILED')
  }

  // Recalculate stats after deletion
  await statsService.recalculateAllStats(userId)
}

/**
 * Get total completion count for a user
 */
export async function getCompletionCount(userId: string): Promise<number> {
  const { count, error } = await supabaseAdmin
    .from('completions')
    .select('*', { count: 'exact', head: true })
    .eq('user_id', userId)

  if (error) {
    return 0
  }

  return count || 0
}

/**
 * Get completion count by status
 */
export async function getCompletionCountByStatus(
  userId: string
): Promise<Record<string, number>> {
  const { data } = await supabaseAdmin
    .from('completions')
    .select('status')
    .eq('user_id', userId)

  const counts: Record<string, number> = {
    done: 0,
    light: 0,
    skipped: 0,
  }

  if (data) {
    for (const c of data) {
      counts[c.status] = (counts[c.status] || 0) + 1
    }
  }

  return counts
}
