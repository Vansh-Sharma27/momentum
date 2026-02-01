import express from 'express'
import cors from 'cors'
import type { VercelRequest, VercelResponse } from '@vercel/node'

// Import routes
import authRoutes from './routes/auth.js'
import habitsRoutes from './routes/habits.js'
import completionsRoutes from './routes/completions.js'
import statsRoutes from './routes/stats.js'
import userRoutes from './routes/user.js'
import calendarRoutes from './routes/calendar.js'
import coachRoutes from './routes/coach.js'
import { errorHandler } from './middleware/errorHandler.js'

const app = express()

// Middleware
app.use(
  cors({
    origin: process.env.FRONTEND_URL || '*',
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization'],
    credentials: true,
  })
)
app.use(express.json())

// Health check endpoint
app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() })
})

// API Routes
app.use('/api/auth', authRoutes)
app.use('/api/habits', habitsRoutes)
app.use('/api/completions', completionsRoutes)
app.use('/api/stats', statsRoutes)
app.use('/api/user', userRoutes)
app.use('/api/calendar', calendarRoutes)
app.use('/api/coach', coachRoutes)

// Error handling middleware
app.use(errorHandler)

// 404 handler
app.use((_req, res) => {
  res.status(404).json({
    error: {
      code: 'NOT_FOUND',
      message: 'Endpoint not found',
    },
  })
})

// For local development
if (process.env.NODE_ENV !== 'production') {
  const PORT = process.env.PORT || 3001
  app.listen(PORT, () => {
    console.log(`🚀 Momentum API running on http://localhost:${PORT}`)
    console.log(`📊 Health check: http://localhost:${PORT}/api/health`)
  })
}

// Export for Vercel serverless
export default function handler(req: VercelRequest, res: VercelResponse) {
  return app(req as unknown as express.Request, res as unknown as express.Response)
}
