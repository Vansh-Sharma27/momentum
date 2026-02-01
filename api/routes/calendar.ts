import { Router } from 'express'
import { asyncHandler, AppError } from '../middleware/errorHandler.js'
import { authMiddleware } from '../middleware/auth.js'
import { supabaseAdmin } from '../config/supabase.js'
import { getMonthRange, getDatesInRange } from '../utils/dates.js'

const router = Router()

// All routes require authentication
router.use(authMiddleware)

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
  days: Record<string, DayData>
}

/**
 * GET /api/calendar/:year/:month
 * Get month completion data
 */
router.get(
  '/:year/:month',
  asyncHandler(async (req, res) => {
    const year = parseInt(req.params.year, 10)
    const month = parseInt(req.params.month, 10)

    if (isNaN(year) || isNaN(month) || month < 1 || month > 12) {
      throw new AppError('Invalid year or month', 400, 'INVALID_DATE')
    }

    const { start, end } = getMonthRange(year, month)
    const dates = getDatesInRange(start, end)

    // Get all active habits for the user
    const { data: habits } = await supabaseAdmin
      .from('habits')
      .select('id, name, icon')
      .eq('user_id', req.userId!)
      .eq('is_active', true)

    const habitList = habits || []
    const totalHabits = habitList.length

    // Get all completions for the month
    const { data: completions } = await supabaseAdmin
      .from('completions')
      .select('habit_id, date, status')
      .eq('user_id', req.userId!)
      .gte('date', start)
      .lte('date', end)

    // Build completion map: date -> habit_id -> status
    const completionMap = new Map<string, Map<string, string>>()
    if (completions) {
      for (const c of completions) {
        if (!completionMap.has(c.date)) {
          completionMap.set(c.date, new Map())
        }
        completionMap.get(c.date)!.set(c.habit_id, c.status)
      }
    }

    // Build response
    const days: Record<string, DayData> = {}

    for (const date of dates) {
      const dateCompletions = completionMap.get(date) || new Map()
      const completedCount = dateCompletions.size

      days[date] = {
        totalHabits,
        completedHabits: completedCount,
        completionPercentage: totalHabits > 0 ? completedCount / totalHabits : 0,
        habits: habitList.map((h) => ({
          id: h.id,
          name: h.name,
          icon: h.icon,
          status: (dateCompletions.get(h.id) as 'done' | 'light' | 'skipped') || null,
        })),
      }
    }

    res.json({ days })
  })
)

/**
 * GET /api/calendar/:date
 * Get detailed data for a specific day
 */
router.get(
  '/:date',
  asyncHandler(async (req, res) => {
    const { date } = req.params

    // Validate date format (YYYY-MM-DD)
    if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) {
      throw new AppError('Invalid date format. Use YYYY-MM-DD', 400, 'INVALID_DATE')
    }

    // Get all active habits for the user
    const { data: habits } = await supabaseAdmin
      .from('habits')
      .select('id, name, icon')
      .eq('user_id', req.userId!)
      .eq('is_active', true)

    const habitList = habits || []
    const totalHabits = habitList.length

    // Get completions for this date
    const { data: completions } = await supabaseAdmin
      .from('completions')
      .select('habit_id, status')
      .eq('user_id', req.userId!)
      .eq('date', date)

    // Build completion map
    const completionMap = new Map<string, string>()
    if (completions) {
      for (const c of completions) {
        completionMap.set(c.habit_id, c.status)
      }
    }

    const completedCount = completionMap.size

    const dayData: DayData = {
      totalHabits,
      completedHabits: completedCount,
      completionPercentage: totalHabits > 0 ? completedCount / totalHabits : 0,
      habits: habitList.map((h) => ({
        id: h.id,
        name: h.name,
        icon: h.icon,
        status: (completionMap.get(h.id) as 'done' | 'light' | 'skipped') || null,
      })),
    }

    res.json(dayData)
  })
)

export default router
