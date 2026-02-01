import { Request, Response, NextFunction } from 'express'
import { supabaseAdmin } from '../config/supabase.js'
import { AppError } from './errorHandler.js'

// Extend Express Request to include user
declare global {
  namespace Express {
    interface Request {
      userId?: string
      userEmail?: string
    }
  }
}

/**
 * Middleware to verify JWT token and attach user to request
 */
export async function authMiddleware(
  req: Request,
  _res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const authHeader = req.headers.authorization

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      throw new AppError('No token provided', 401, 'NO_TOKEN')
    }

    const token = authHeader.split(' ')[1]

    // Verify the JWT token with Supabase
    const {
      data: { user },
      error,
    } = await supabaseAdmin.auth.getUser(token)

    if (error || !user) {
      throw new AppError('Invalid or expired token', 401, 'INVALID_TOKEN')
    }

    // Attach user info to request
    req.userId = user.id
    req.userEmail = user.email

    next()
  } catch (error) {
    if (error instanceof AppError) {
      next(error)
    } else {
      next(new AppError('Authentication failed', 401, 'AUTH_FAILED'))
    }
  }
}

/**
 * Optional auth middleware - doesn't fail if no token present
 */
export async function optionalAuthMiddleware(
  req: Request,
  _res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const authHeader = req.headers.authorization

    if (authHeader && authHeader.startsWith('Bearer ')) {
      const token = authHeader.split(' ')[1]
      const {
        data: { user },
      } = await supabaseAdmin.auth.getUser(token)

      if (user) {
        req.userId = user.id
        req.userEmail = user.email
      }
    }

    next()
  } catch {
    // Silently continue without auth
    next()
  }
}
