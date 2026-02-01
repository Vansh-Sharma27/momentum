// SP and Level calculation utilities

// SP awarded for each completion type
export const SP_AWARDS = {
  done: 25,
  light: 15,
  skipped: 5,
} as const

// Level thresholds (exponential curve)
// Level 1: 0 SP, Level 2: 100 SP, Level 3: 250 SP, etc.
export const LEVEL_THRESHOLDS = [
  0, 100, 250, 500, 850, 1300, 1900, 2600, 3500, 4600, 6000, 7800, 10000, 12600,
  15700, 19400, 23800, 29000, 35100, 42200, 50000,
]

/**
 * Calculate SP earned for a completion status
 */
export function calculateSP(
  status: 'done' | 'light' | 'skipped',
  baseSP: number = 25,
  difficulty: number = 1
): number {
  const multiplier = SP_AWARDS[status] / 25 // Normalize to base 25
  return Math.round(baseSP * multiplier * (1 + (difficulty - 1) * 0.2))
}

/**
 * Get level from total SP
 */
export function getLevel(totalSP: number): number {
  for (let i = LEVEL_THRESHOLDS.length - 1; i >= 0; i--) {
    if (totalSP >= LEVEL_THRESHOLDS[i]) {
      return i + 1
    }
  }
  return 1
}

/**
 * Get the SP threshold for a specific level
 */
export function getLevelThreshold(level: number): number {
  if (level <= 0) return 0
  if (level > LEVEL_THRESHOLDS.length) {
    // Beyond defined levels, use exponential growth
    const lastThreshold = LEVEL_THRESHOLDS[LEVEL_THRESHOLDS.length - 1]
    const extraLevels = level - LEVEL_THRESHOLDS.length
    return lastThreshold + extraLevels * 10000
  }
  return LEVEL_THRESHOLDS[level - 1]
}

/**
 * Get SP required for next level
 */
export function getSPToNextLevel(totalSP: number): number {
  const currentLevel = getLevel(totalSP)
  const nextThreshold = getLevelThreshold(currentLevel + 1)
  return nextThreshold - totalSP
}

/**
 * Calculate level progress (0 to 1)
 */
export function getLevelProgress(totalSP: number): number {
  const level = getLevel(totalSP)
  const currentThreshold = getLevelThreshold(level)
  const nextThreshold = getLevelThreshold(level + 1)
  const progress = (totalSP - currentThreshold) / (nextThreshold - currentThreshold)
  return Math.min(Math.max(progress, 0), 1)
}

/**
 * Calculate momentum from completions
 * Momentum is cumulative and never decreases
 * Each day with ANY activity adds base 10 + (completions * 5 for done, 2 for others)
 */
export function calculateDailyMomentum(
  completions: Array<{ status: 'done' | 'light' | 'skipped' }>
): number {
  if (completions.length === 0) return 0

  let momentum = 10 // Base for showing up
  for (const c of completions) {
    momentum += c.status === 'done' ? 5 : 2
  }
  return momentum
}

/**
 * Calculate chain (consecutive days with at least one action)
 * @param completionDates Array of dates in YYYY-MM-DD format that have completions
 * @returns Number of consecutive days including today
 */
export function calculateChain(completionDates: string[]): number {
  if (completionDates.length === 0) return 0

  const today = new Date()
  today.setHours(0, 0, 0, 0)

  // Sort dates descending
  const sortedDates = [...completionDates]
    .map((d) => new Date(d))
    .sort((a, b) => b.getTime() - a.getTime())

  // Check if today or yesterday has activity (to allow for timezone flexibility)
  const mostRecent = sortedDates[0]
  const daysSinceMostRecent = Math.floor(
    (today.getTime() - mostRecent.getTime()) / (1000 * 60 * 60 * 24)
  )

  // If more than 1 day gap, chain is broken
  if (daysSinceMostRecent > 1) return 0

  // Count consecutive days
  let chain = 1
  for (let i = 1; i < sortedDates.length; i++) {
    const diff = Math.floor(
      (sortedDates[i - 1].getTime() - sortedDates[i].getTime()) /
        (1000 * 60 * 60 * 24)
    )
    if (diff === 1) {
      chain++
    } else {
      break
    }
  }

  return chain
}
