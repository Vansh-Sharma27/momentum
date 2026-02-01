import { Router } from 'express'
import { asyncHandler } from '../middleware/errorHandler.js'
import { authMiddleware } from '../middleware/auth.js'
import * as coachService from '../services/coachService.js'

const router = Router()

// All routes require authentication
router.use(authMiddleware)

/**
 * POST /api/coach/prompt
 * Get AI coaching advice
 */
router.post(
  '/prompt',
  asyncHandler(async (req, res) => {
    const { prompt, mood } = req.body

    const advice = await coachService.getCoachingAdvice(
      req.userId!,
      prompt,
      mood
    )

    res.json({ message: advice })
  })
)

/**
 * GET /api/coach/daily
 * Get a daily coaching message
 */
router.get(
  '/daily',
  asyncHandler(async (req, res) => {
    const advice = await coachService.getCoachingAdvice(req.userId!)
    res.json({ message: advice })
  })
)

/**
 * GET /api/coach/reflection
 * Get a reflection prompt
 */
router.get(
  '/reflection',
  asyncHandler(async (req, res) => {
    const prompt = await coachService.getReflectionPrompt(req.userId!)
    res.json({ prompt })
  })
)

export default router
