import { Router } from 'express'
import { asyncHandler } from '../middleware/errorHandler.js'
import { authMiddleware } from '../middleware/auth.js'
import * as statsService from '../services/statsService.js'

const router = Router()

// All routes require authentication
router.use(authMiddleware)

/**
 * GET /api/stats
 * Get current user stats (level, SP, momentum, chain)
 */
router.get(
  '/',
  asyncHandler(async (req, res) => {
    const stats = await statsService.getUserStats(req.userId!)
    res.json(stats)
  })
)

/**
 * GET /api/stats/week
 * Get weekly summary (7 days)
 */
router.get(
  '/week',
  asyncHandler(async (req, res) => {
    const weekStats = await statsService.getWeekStats(req.userId!)
    res.json(weekStats)
  })
)

/**
 * POST /api/stats/recalculate
 * Recalculate all stats from completions (admin/debug endpoint)
 */
router.post(
  '/recalculate',
  asyncHandler(async (req, res) => {
    const stats = await statsService.recalculateAllStats(req.userId!)
    res.json(stats)
  })
)

export default router
