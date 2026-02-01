import { Router } from 'express'
import { asyncHandler, AppError } from '../middleware/errorHandler.js'
import { authMiddleware } from '../middleware/auth.js'
import * as authService from '../services/authService.js'

const router = Router()

/**
 * POST /api/auth/signup
 * Register a new user
 */
router.post(
  '/signup',
  asyncHandler(async (req, res) => {
    const { name, email, password } = req.body

    if (!name || !email || !password) {
      throw new AppError('Name, email, and password are required', 400, 'MISSING_FIELDS')
    }

    if (password.length < 8) {
      throw new AppError('Password must be at least 8 characters', 400, 'WEAK_PASSWORD')
    }

    const result = await authService.signUp(name, email, password)
    res.status(201).json(result)
  })
)

/**
 * POST /api/auth/login
 * Log in an existing user
 */
router.post(
  '/login',
  asyncHandler(async (req, res) => {
    const { email, password } = req.body

    if (!email || !password) {
      throw new AppError('Email and password are required', 400, 'MISSING_FIELDS')
    }

    const result = await authService.logIn(email, password)
    res.json(result)
  })
)

/**
 * POST /api/auth/logout
 * Log out the current user
 */
router.post(
  '/logout',
  authMiddleware,
  asyncHandler(async (req, res) => {
    const token = req.headers.authorization?.split(' ')[1]
    if (token) {
      await authService.logOut(token)
    }
    res.json({ success: true })
  })
)

/**
 * GET /api/auth/me
 * Get the current authenticated user
 */
router.get(
  '/me',
  authMiddleware,
  asyncHandler(async (req, res) => {
    const user = await authService.getCurrentUser(req.userId!)
    res.json(user)
  })
)

/**
 * POST /api/auth/forgot-password
 * Request a password reset email
 */
router.post(
  '/forgot-password',
  asyncHandler(async (req, res) => {
    const { email } = req.body

    if (!email) {
      throw new AppError('Email is required', 400, 'MISSING_EMAIL')
    }

    await authService.requestPasswordReset(email)
    
    // Always return success to prevent email enumeration
    res.json({ 
      success: true, 
      message: 'If an account exists with this email, a reset link has been sent' 
    })
  })
)

export default router
