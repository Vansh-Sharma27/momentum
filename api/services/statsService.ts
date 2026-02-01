import { supabaseAdmin, DbUserStats, DbCompletion } from '../config/supabase.js'
import { AppError } from '../middleware/errorHandler.js'
import {
  getLevel,
  getLevelProgress,
  getSPToNextLevel,
  calculateChain,
  calculateDailyMomentum,
} from '../utils/calculations.js'
import { getTodayDate, getWeekRange, getDatesInRange } from '../utils/dates.js'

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

export interface WeekStats {
  date: string
  completed: number
  total: number
}

/**
 * Get or create user stats
 */
export async function getOrCreateUserStats(userId: string): Promise<DbUserStats> {
  const { data, error } = await supabaseAdmin
    .from('user_stats')
    .select('*')
    .eq('user_id', userId)
    .single()

  if (error || !data) {
    // Create initial stats
    const { data: newStats, error: createError } = await supabaseAdmin
      .from('user_stats')
      .insert({
        user_id: userId,
        total_sp: 0,
        momentum: 0,
        level: 1,
        current_chain: 0,
        longest_chain: 0,
      })
      .select()
      .single()

    if (createError) {
      throw new AppError('Failed to create user stats', 500, 'STATS_CREATE_FAILED')
    }

    return newStats
  }

  return data
}

/**
 * Get full stats for the user
 */
export async function getUserStats(userId: string): Promise<Stats> {
  const userStats = await getOrCreateUserStats(userId)
  const today = getTodayDate()

  // Get today's completion counts
  const { data: todayCompletions } = await supabaseAdmin
    .from('completions')
    .select('*')
    .eq('user_id', userId)
    .eq('date', today)

  // Get total active habits
  const { count: totalHabits } = await supabaseAdmin
    .from('habits')
    .select('*', { count: 'exact', head: true })
    .eq('user_id', userId)
    .eq('is_active', true)

  const completedToday = todayCompletions?.length || 0
  const totalToday = totalHabits || 0

  return {
    level: userStats.level,
    total_sp: userStats.total_sp,
    sp_to_next_level: getSPToNextLevel(userStats.total_sp),
    level_progress: getLevelProgress(userStats.total_sp),
    momentum: userStats.momentum,
    current_chain: userStats.current_chain,
    longest_chain: userStats.longest_chain,
    today_completions: completedToday,
    today_total: totalToday,
  }
}

/**
 * Get weekly stats for the past 7 days
 */
export async function getWeekStats(userId: string): Promise<WeekStats[]> {
  const { start, end } = getWeekRange()
  const dates = getDatesInRange(start, end)

  // Get completions for this week
  const { data: completions } = await supabaseAdmin
    .from('completions')
    .select('date')
    .eq('user_id', userId)
    .gte('date', start)
    .lte('date', end)

  // Get total active habits
  const { count: totalHabits } = await supabaseAdmin
    .from('habits')
    .select('*', { count: 'exact', head: true })
    .eq('user_id', userId)
    .eq('is_active', true)

  const total = totalHabits || 0

  // Count completions per date
  const completionCounts = new Map<string, number>()
  if (completions) {
    for (const c of completions) {
      const count = completionCounts.get(c.date) || 0
      completionCounts.set(c.date, count + 1)
    }
  }

  return dates.map((date) => ({
    date,
    completed: completionCounts.get(date) || 0,
    total,
  }))
}

/**
 * Update user stats after a completion
 */
export async function updateStatsAfterCompletion(
  userId: string,
  spEarned: number
): Promise<Stats> {
  const currentStats = await getOrCreateUserStats(userId)

  // Calculate new totals
  const newTotalSP = currentStats.total_sp + spEarned
  const newLevel = getLevel(newTotalSP)

  // Get today's completions for momentum
  const today = getTodayDate()
  const { data: todayCompletions } = await supabaseAdmin
    .from('completions')
    .select('status')
    .eq('user_id', userId)
    .eq('date', today)

  const dailyMomentum = calculateDailyMomentum(
    (todayCompletions as Array<{ status: 'done' | 'light' | 'skipped' }>) || []
  )

  // Get all completion dates for chain calculation
  const { data: allCompletions } = await supabaseAdmin
    .from('completions')
    .select('date')
    .eq('user_id', userId)
    .order('date', { ascending: false })
    .limit(90)

  const uniqueDates = [...new Set(allCompletions?.map((c) => c.date) || [])]
  const newChain = calculateChain(uniqueDates)
  const newLongestChain = Math.max(currentStats.longest_chain, newChain)

  // Update stats
  const { error } = await supabaseAdmin
    .from('user_stats')
    .update({
      total_sp: newTotalSP,
      level: newLevel,
      momentum: currentStats.momentum + dailyMomentum,
      current_chain: newChain,
      longest_chain: newLongestChain,
      updated_at: new Date().toISOString(),
    })
    .eq('user_id', userId)

  if (error) {
    throw new AppError('Failed to update stats', 500, 'STATS_UPDATE_FAILED')
  }

  return getUserStats(userId)
}

/**
 * Recalculate all stats from completions (for repair/consistency)
 */
export async function recalculateAllStats(userId: string): Promise<Stats> {
  // Get all completions
  const { data: completions } = await supabaseAdmin
    .from('completions')
    .select('*')
    .eq('user_id', userId)
    .order('date', { ascending: true })

  if (!completions || completions.length === 0) {
    // Reset to initial stats
    await supabaseAdmin.from('user_stats').upsert({
      user_id: userId,
      total_sp: 0,
      momentum: 0,
      level: 1,
      current_chain: 0,
      longest_chain: 0,
      updated_at: new Date().toISOString(),
    })
    return getUserStats(userId)
  }

  // Calculate totals
  let totalSP = 0
  let totalMomentum = 0

  // Group completions by date for momentum
  const completionsByDate = new Map<string, DbCompletion[]>()
  for (const c of completions) {
    totalSP += c.sp_earned
    const dateCompletions = completionsByDate.get(c.date) || []
    dateCompletions.push(c)
    completionsByDate.set(c.date, dateCompletions)
  }

  // Calculate momentum for each day
  for (const [, dayCompletions] of completionsByDate) {
    totalMomentum += calculateDailyMomentum(
      dayCompletions as Array<{ status: 'done' | 'light' | 'skipped' }>
    )
  }

  // Calculate chain
  const uniqueDates = [...completionsByDate.keys()].sort().reverse()
  const currentChain = calculateChain(uniqueDates)

  // Calculate longest chain (simplified - would need more complex logic for accurate historical)
  const longestChain = Math.max(currentChain, completions.length > 0 ? 1 : 0)

  // Update stats
  await supabaseAdmin.from('user_stats').upsert({
    user_id: userId,
    total_sp: totalSP,
    momentum: totalMomentum,
    level: getLevel(totalSP),
    current_chain: currentChain,
    longest_chain: longestChain,
    updated_at: new Date().toISOString(),
  })

  return getUserStats(userId)
}
