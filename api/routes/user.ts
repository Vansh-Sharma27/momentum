import { Router } from 'express'
import { asyncHandler, AppError } from '../middleware/errorHandler.js'
import { authMiddleware } from '../middleware/auth.js'
import { supabaseAdmin } from '../config/supabase.js'
import * as authService from '../services/authService.js'
import * as achievementService from '../services/achievementService.js'
import * as completionService from '../services/completionService.js'
import * as habitService from '../services/habitService.js'
import * as statsService from '../services/statsService.js'

const router = Router()

// All routes require authentication
router.use(authMiddleware)

/**
 * GET /api/user/profile
 * Get current user's profile
 */
router.get(
  '/profile',
  asyncHandler(async (req, res) => {
    const { data: profile, error } = await supabaseAdmin
      .from('profiles')
      .select('*')
      .eq('id', req.userId!)
      .single()

    if (error || !profile) {
      throw new AppError('Profile not found', 404, 'PROFILE_NOT_FOUND')
    }

    // Get email from auth
    const { data: authUser } = await supabaseAdmin.auth.admin.getUserById(req.userId!)

    res.json({
      id: profile.id,
      name: profile.name,
      email: authUser.user?.email || '',
      avatar: profile.avatar,
    })
  })
)

/**
 * PUT /api/user/profile
 * Update current user's profile
 */
router.put(
  '/profile',
  asyncHandler(async (req, res) => {
    const { name, avatar } = req.body

    const updates: Record<string, string> = {}
    if (name !== undefined) updates.name = name
    if (avatar !== undefined) updates.avatar = avatar

    if (Object.keys(updates).length === 0) {
      throw new AppError('No fields to update', 400, 'NO_UPDATES')
    }

    const { data: profile, error } = await supabaseAdmin
      .from('profiles')
      .update(updates)
      .eq('id', req.userId!)
      .select()
      .single()

    if (error) {
      throw new AppError('Failed to update profile', 500, 'UPDATE_PROFILE_FAILED')
    }

    // Get email from auth
    const { data: authUser } = await supabaseAdmin.auth.admin.getUserById(req.userId!)

    res.json({
      id: profile.id,
      name: profile.name,
      email: authUser.user?.email || '',
      avatar: profile.avatar,
    })
  })
)

/**
 * GET /api/user/stats/lifetime
 * Get lifetime stats for the user
 */
router.get(
  '/stats/lifetime',
  asyncHandler(async (req, res) => {
    const stats = await statsService.getUserStats(req.userId!)
    const habitCount = await habitService.getHabitCount(req.userId!)
    const completionCount = await completionService.getCompletionCount(req.userId!)
    const completionsByStatus = await completionService.getCompletionCountByStatus(req.userId!)

    // Calculate completion rate
    const totalCompletions = completionsByStatus.done + completionsByStatus.light
    const totalAttempts = completionCount
    const completionRate = totalAttempts > 0 ? totalCompletions / totalAttempts : 0

    // Get days active (unique dates with completions)
    const { data: uniqueDates } = await supabaseAdmin
      .from('completions')
      .select('date')
      .eq('user_id', req.userId!)

    const daysActive = new Set(uniqueDates?.map((d) => d.date) || []).size

    res.json({
      totalSP: stats.total_sp,
      level: stats.level,
      habitsCreated: habitCount,
      habitsCompleted: completionsByStatus.done + completionsByStatus.light,
      longestStreak: stats.longest_chain,
      currentStreak: stats.current_chain,
      daysActive,
      completionRate,
    })
  })
)

/**
 * GET /api/user/achievements
 * Get all achievements with progress
 */
router.get(
  '/achievements',
  asyncHandler(async (req, res) => {
    const achievements = await achievementService.getUserAchievements(req.userId!)
    res.json(achievements)
  })
)

/**
 * POST /api/user/export
 * Export user data
 */
router.post(
  '/export',
  asyncHandler(async (req, res) => {
    const { format = 'json' } = req.body

    // Get all user data
    const [profile, habits, completions, stats, achievements] = await Promise.all([
      supabaseAdmin.from('profiles').select('*').eq('id', req.userId!).single(),
      supabaseAdmin.from('habits').select('*').eq('user_id', req.userId!),
      supabaseAdmin.from('completions').select('*').eq('user_id', req.userId!),
      supabaseAdmin.from('user_stats').select('*').eq('user_id', req.userId!).single(),
      achievementService.getUserAchievements(req.userId!),
    ])

    const exportData = {
      exportedAt: new Date().toISOString(),
      profile: profile.data,
      stats: stats.data,
      habits: habits.data,
      completions: completions.data,
      achievements,
    }

    if (format === 'csv') {
      // Generate CSV for completions (main data)
      const headers = ['date', 'habit_name', 'status', 'sp_earned', 'skip_reason']
      const habitMap = new Map(habits.data?.map((h) => [h.id, h.name]) || [])

      const rows = (completions.data || []).map((c) => [
        c.date,
        habitMap.get(c.habit_id) || 'Unknown',
        c.status,
        c.sp_earned,
        c.skip_reason || '',
      ])

      const csv = [headers.join(','), ...rows.map((r) => r.join(','))].join('\n')

      res.setHeader('Content-Type', 'text/csv')
      res.setHeader('Content-Disposition', 'attachment; filename=momentum-export.csv')
      res.send(csv)
    } else {
      res.setHeader('Content-Type', 'application/json')
      res.setHeader(
        'Content-Disposition',
        'attachment; filename=momentum-export.json'
      )
      res.json(exportData)
    }
  })
)

/**
 * PUT /api/user/password
 * Change user's password
 */
router.put(
  '/password',
  asyncHandler(async (req, res) => {
    const { currentPassword, newPassword } = req.body

    if (!currentPassword || !newPassword) {
      throw new AppError(
        'Current and new password are required',
        400,
        'MISSING_PASSWORDS'
      )
    }

    if (newPassword.length < 8) {
      throw new AppError(
        'New password must be at least 8 characters',
        400,
        'WEAK_PASSWORD'
      )
    }

    await authService.changePassword(req.userId!, currentPassword, newPassword)
    res.json({ success: true })
  })
)

export default router
