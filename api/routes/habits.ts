import { Router } from 'express'
import { asyncHandler, AppError } from '../middleware/errorHandler.js'
import { authMiddleware } from '../middleware/auth.js'
import * as habitService from '../services/habitService.js'

const router = Router()

// All routes require authentication
router.use(authMiddleware)

/**
 * GET /api/habits
 * Get all active habits with today's completion status
 */
router.get(
  '/',
  asyncHandler(async (req, res) => {
    const habits = await habitService.getHabitsWithStatus(req.userId!)
    res.json(habits)
  })
)

/**
 * POST /api/habits
 * Create a new habit
 */
router.post(
  '/',
  asyncHandler(async (req, res) => {
    const { name, icon, category, base_sp, difficulty, flow_id } = req.body

    if (!name || name.trim().length === 0) {
      throw new AppError('Habit name is required', 400, 'MISSING_NAME')
    }

    const habit = await habitService.createHabit(req.userId!, {
      name: name.trim(),
      icon,
      category,
      base_sp,
      difficulty,
      flow_id,
    })

    res.status(201).json(habit)
  })
)

/**
 * PUT /api/habits/:id
 * Update an existing habit
 */
router.put(
  '/:id',
  asyncHandler(async (req, res) => {
    const { id } = req.params
    const { name, icon, category, base_sp, difficulty, flow_id } = req.body

    const habit = await habitService.updateHabit(req.userId!, id, {
      name: name?.trim(),
      icon,
      category,
      base_sp,
      difficulty,
      flow_id,
    })

    res.json(habit)
  })
)

/**
 * DELETE /api/habits/:id
 * Soft delete a habit
 */
router.delete(
  '/:id',
  asyncHandler(async (req, res) => {
    const { id } = req.params
    await habitService.deleteHabit(req.userId!, id)
    res.json({ success: true })
  })
)

/**
 * GET /api/habits/:id
 * Get a single habit by ID
 */
router.get(
  '/:id',
  asyncHandler(async (req, res) => {
    const { id } = req.params
    const habit = await habitService.getHabitById(req.userId!, id)

    if (!habit) {
      throw new AppError('Habit not found', 404, 'HABIT_NOT_FOUND')
    }

    res.json(habit)
  })
)

export default router
