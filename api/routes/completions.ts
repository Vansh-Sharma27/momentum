import { Router } from 'express'
import { asyncHandler, AppError } from '../middleware/errorHandler.js'
import { authMiddleware } from '../middleware/auth.js'
import * as completionService from '../services/completionService.js'

const router = Router()

// All routes require authentication
router.use(authMiddleware)

/**
 * POST /api/completions
 * Record a habit completion
 */
router.post(
  '/',
  asyncHandler(async (req, res) => {
    const { habit_id, status, skip_reason, notes, date } = req.body

    if (!habit_id) {
      throw new AppError('Habit ID is required', 400, 'MISSING_HABIT_ID')
    }

    if (!status || !['done', 'light', 'skipped'].includes(status)) {
      throw new AppError(
        'Status must be one of: done, light, skipped',
        400,
        'INVALID_STATUS'
      )
    }

    const result = await completionService.recordCompletion(req.userId!, {
      habit_id,
      status,
      skip_reason,
      notes,
      date,
    })

    res.status(201).json(result)
  })
)

/**
 * GET /api/completions
 * Get completions for a date or date range
 * Query params: date (single day) or start & end (range)
 */
router.get(
  '/',
  asyncHandler(async (req, res) => {
    const { date, start, end } = req.query

    if (date && typeof date === 'string') {
      // Single date query
      const completions = await completionService.getCompletionsByDate(
        req.userId!,
        date
      )
      res.json(completions)
    } else if (
      start &&
      end &&
      typeof start === 'string' &&
      typeof end === 'string'
    ) {
      // Date range query
      const completions = await completionService.getCompletionsInRange(
        req.userId!,
        start,
        end
      )
      res.json(completions)
    } else {
      throw new AppError(
        'Provide either date or start & end query parameters',
        400,
        'MISSING_DATE_PARAMS'
      )
    }
  })
)

/**
 * DELETE /api/completions/:id
 * Delete a completion
 */
router.delete(
  '/:id',
  asyncHandler(async (req, res) => {
    const { id } = req.params
    await completionService.deleteCompletion(req.userId!, id)
    res.json({ success: true })
  })
)

export default router
