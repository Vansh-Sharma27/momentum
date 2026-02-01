import { useEffect, useState, useMemo } from 'react'
import { motion, AnimatePresence } from 'motion/react'
import { Sparkles } from 'lucide-react'

interface CelebrationProps {
  sp: number
  onComplete: () => void
}

interface Particle {
  id: number
  x: number
  y: number
  size: number
  color: string
  delay: number
  duration: number
}

export function Celebration({ sp, onComplete }: CelebrationProps) {
  const [isVisible, setIsVisible] = useState(false)

  const particles = useMemo(() => {
    const colors = ['#10B981', '#0D9488', '#14B8A6', '#F97316', '#FACC15', '#A78BFA', '#F472B6']
    return Array.from({ length: 12 }, (_, i): Particle => ({
      id: i,
      x: Math.random() * 200 - 100,
      y: Math.random() * -150 - 50,
      size: Math.random() * 8 + 4,
      color: colors[Math.floor(Math.random() * colors.length)],
      delay: Math.random() * 0.3,
      duration: 1 + Math.random() * 0.5,
    }))
  }, [])

  useEffect(() => {
    setIsVisible(true)
    const timer = setTimeout(() => {
      setIsVisible(false)
      setTimeout(onComplete, 300)
    }, 2000)
    return () => clearTimeout(timer)
  }, [onComplete])

  return (
    <AnimatePresence>
      {isVisible && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.3 }}
          className="fixed inset-0 z-50 flex items-center justify-center pointer-events-none"
        >
          {/* Subtle backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute inset-0 bg-gradient-to-b from-transparent via-surface/20 to-transparent"
          />

          {/* Main celebration card */}
          <motion.div
            initial={{ scale: 0.5, opacity: 0, y: 20 }}
            animate={{ scale: 1, opacity: 1, y: 0 }}
            exit={{ scale: 0.8, opacity: 0, y: -20 }}
            transition={{ type: 'spring', stiffness: 400, damping: 25 }}
            className="relative bg-surface rounded-3xl p-10 text-center"
            style={{ boxShadow: 'var(--shadow-elevated)' }}
          >
            {/* Particle effects */}
            <div className="absolute inset-0 overflow-visible pointer-events-none">
              {particles.map((particle) => (
                <motion.div
                  key={particle.id}
                  initial={{ x: 0, y: 0, scale: 0, opacity: 0 }}
                  animate={{
                    x: particle.x,
                    y: particle.y,
                    scale: [0, 1, 0.5],
                    opacity: [0, 1, 0],
                  }}
                  transition={{
                    duration: particle.duration,
                    delay: particle.delay,
                    ease: 'easeOut',
                  }}
                  style={{
                    position: 'absolute',
                    left: '50%',
                    top: '50%',
                    width: particle.size,
                    height: particle.size,
                    borderRadius: '50%',
                    backgroundColor: particle.color,
                  }}
                />
              ))}
            </div>

            {/* Icon container */}
            <motion.div
              initial={{ scale: 0, rotate: -180 }}
              animate={{ scale: 1, rotate: 0 }}
              transition={{ type: 'spring', stiffness: 300, delay: 0.1 }}
              className="relative mb-5"
            >
              <div className="w-20 h-20 rounded-3xl bg-gradient-to-br from-success via-primary to-secondary mx-auto flex items-center justify-center">
                <motion.div
                  animate={{ rotate: [0, 10, -10, 0] }}
                  transition={{ repeat: Infinity, duration: 2, ease: 'easeInOut' }}
                >
                  <Sparkles className="w-10 h-10 text-white" />
                </motion.div>
              </div>

              {/* Orbiting sparkles */}
              <motion.div
                className="absolute -top-2 -right-2"
                animate={{
                  scale: [1, 1.3, 1],
                  rotate: [0, 180, 360],
                }}
                transition={{ repeat: Infinity, duration: 3, ease: 'linear' }}
              >
                <SparkleIcon className="w-6 h-6 text-accent" />
              </motion.div>
              <motion.div
                className="absolute -bottom-1 -left-3"
                animate={{
                  scale: [1, 1.2, 1],
                  rotate: [0, -180, -360],
                }}
                transition={{ repeat: Infinity, duration: 4, ease: 'linear', delay: 0.5 }}
              >
                <SparkleIcon className="w-5 h-5 text-primary" />
              </motion.div>
              <motion.div
                className="absolute top-0 -left-4"
                animate={{
                  scale: [1, 1.4, 1],
                }}
                transition={{ repeat: Infinity, duration: 2, ease: 'easeInOut', delay: 0.3 }}
              >
                <SparkleIcon className="w-4 h-4 text-secondary" />
              </motion.div>
            </motion.div>

            {/* Text content */}
            <motion.p
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
              className="text-text-muted font-medium mb-2"
            >
              Your plant is thriving!
            </motion.p>

            <motion.div
              initial={{ opacity: 0, scale: 0.5 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.3, type: 'spring', stiffness: 300 }}
              className="flex items-center justify-center gap-2"
            >
              <span className="text-4xl font-bold text-primary font-display">+{sp}</span>
              <span className="text-xl font-semibold text-text-muted">SP</span>
            </motion.div>

            {/* Motivational message */}
            <motion.p
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.5 }}
              className="text-sm text-text-muted mt-3"
            >
              Keep nurturing your habits
            </motion.p>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}

function SparkleIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="currentColor">
      <path d="M12 0L14.59 9.41L24 12L14.59 14.59L12 24L9.41 14.59L0 12L9.41 9.41L12 0Z" />
    </svg>
  )
}
