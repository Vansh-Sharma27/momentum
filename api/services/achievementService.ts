import { supabaseAdmin, DbAchievement, DbUserAchievement } from '../config/supabase.js'
import { AppError } from '../middleware/errorHandler.js'

export interface Achievement {
  id: string
  name: string
  description: string
  icon: string
  unlockedAt: string | null
  progress: number
  requirement: number
  category: 'streak' | 'completion' | 'milestone' | 'special'
}

/**
 * Get all achievements with user's progress
 */
export async function getUserAchievements(userId: string): Promise<Achievement[]> {
  // Get all achievement definitions
  const { data: achievements, error: achievementsError } = await supabaseAdmin
    .from('achievements')
    .select('*')

  if (achievementsError) {
    throw new AppError('Failed to fetch achievements', 500, 'FETCH_ACHIEVEMENTS_FAILED')
  }

  // Get user's unlocked achievements and progress
  const { data: userAchievements } = await supabaseAdmin
    .from('user_achievements')
    .select('*')
    .eq('user_id', userId)

  const userAchievementMap = new Map<string, DbUserAchievement>()
  if (userAchievements) {
    for (const ua of userAchievements) {
      userAchievementMap.set(ua.achievement_id, ua)
    }
  }

  // Get current stats for progress calculation
  const stats = await getCurrentProgress(userId)

  // Merge achievements with user progress
  return (achievements || []).map((a: DbAchievement) => {
    const userA = userAchievementMap.get(a.id)
    const calculatedProgress = calculateProgress(a, stats)

    return {
      id: a.id,
      name: a.name,
      description: a.description || '',
      icon: a.icon,
      unlockedAt: userA?.unlocked_at || null,
      progress: userA?.progress || calculatedProgress,
      requirement: a.requirement,
      category: a.category as Achievement['category'],
    }
  })
}

/**
 * Get current progress data for a user
 */
async function getCurrentProgress(userId: string): Promise<{
  totalCompletions: number
  streakCount: number
  level: number
  totalSP: number
  skipCount: number
  lightCount: number
  habitCount: number
}> {
  // Get completion counts
  const { data: completions } = await supabaseAdmin
    .from('completions')
    .select('status')
    .eq('user_id', userId)

  let totalCompletions = 0
  let skipCount = 0
  let lightCount = 0

  if (completions) {
    for (const c of completions) {
      totalCompletions++
      if (c.status === 'skipped') skipCount++
      if (c.status === 'light') lightCount++
    }
  }

  // Get user stats
  const { data: stats } = await supabaseAdmin
    .from('user_stats')
    .select('*')
    .eq('user_id', userId)
    .single()

  // Get habit count
  const { count: habitCount } = await supabaseAdmin
    .from('habits')
    .select('*', { count: 'exact', head: true })
    .eq('user_id', userId)

  return {
    totalCompletions,
    streakCount: stats?.current_chain || 0,
    level: stats?.level || 1,
    totalSP: stats?.total_sp || 0,
    skipCount,
    lightCount,
    habitCount: habitCount || 0,
  }
}

/**
 * Calculate progress towards an achievement
 */
function calculateProgress(
  achievement: DbAchievement,
  stats: Awaited<ReturnType<typeof getCurrentProgress>>
): number {
  let current = 0

  switch (achievement.id) {
    case 'first_habit':
      current = stats.habitCount
      break
    case 'first_completion':
    case 'completions_10':
    case 'completions_50':
    case 'completions_100':
    case 'completions_500':
      current = stats.totalCompletions
      break
    case 'streak_3':
    case 'streak_7':
    case 'streak_14':
    case 'streak_30':
      current = stats.streakCount
      break
    case 'level_5':
    case 'level_10':
    case 'level_20':
      current = stats.level
      break
    case 'sp_1000':
    case 'sp_5000':
      current = stats.totalSP
      break
    case 'first_skip':
      current = stats.skipCount > 0 ? 1 : 0
      break
    case 'light_version':
      current = stats.lightCount > 0 ? 1 : 0
      break
    default:
      current = 0
  }

  return Math.min(current / achievement.requirement, 1)
}

/**
 * Check and update achievements for a user
 */
export async function checkAndUpdateAchievements(userId: string): Promise<Achievement[]> {
  const achievements = await getUserAchievements(userId)
  const newlyUnlocked: Achievement[] = []

  for (const achievement of achievements) {
    // Skip if already unlocked
    if (achievement.unlockedAt) continue

    // Check if now complete
    if (achievement.progress >= 1) {
      // Unlock the achievement
      await supabaseAdmin.from('user_achievements').upsert({
        user_id: userId,
        achievement_id: achievement.id,
        unlocked_at: new Date().toISOString(),
        progress: 1,
      })

      achievement.unlockedAt = new Date().toISOString()
      newlyUnlocked.push(achievement)
    } else {
      // Update progress
      await supabaseAdmin.from('user_achievements').upsert({
        user_id: userId,
        achievement_id: achievement.id,
        progress: achievement.progress,
      })
    }
  }

  return newlyUnlocked
}

/**
 * Initialize achievements for a new user
 */
export async function initializeUserAchievements(userId: string): Promise<void> {
  const { data: achievements } = await supabaseAdmin
    .from('achievements')
    .select('id')

  if (!achievements) return

  const userAchievements = achievements.map((a) => ({
    user_id: userId,
    achievement_id: a.id,
    progress: 0,
    unlocked_at: null,
  }))

  await supabaseAdmin.from('user_achievements').upsert(userAchievements)
}
