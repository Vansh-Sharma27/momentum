// Mini plant visualization for calendar

import { motion } from 'motion/react'

interface CalendarPlantProps {
  completionPercentage: number
  size?: number
}

export function CalendarPlant({ completionPercentage, size = 24 }: CalendarPlantProps) {
  const getPlantStage = (percentage: number) => {
    if (percentage === 0) return 'empty'
    if (percentage <= 25) return 'seed'
    if (percentage <= 50) return 'seedling'
    if (percentage <= 75) return 'sprout'
    if (percentage < 100) return 'tree'
    return 'flowering'
  }
  
  const stage = getPlantStage(completionPercentage)
  
  // Empty soil - gray dot
  if (stage === 'empty') {
    return (
      <svg width={size} height={size} viewBox="0 0 24 24">
        <circle cx="12" cy="20" r="2" fill="#D1D5DB" />
      </svg>
    )
  }
  
  // Seed - tiny green dot
  if (stage === 'seed') {
    return (
      <motion.svg
        width={size}
        height={size}
        viewBox="0 0 24 24"
        initial={{ scale: 0 }}
        animate={{ scale: 1 }}
        transition={{ type: 'spring', stiffness: 400, damping: 15 }}
      >
        <circle cx="12" cy="20" r="2" fill="#10B981" />
      </motion.svg>
    )
  }
  
  // Seedling - small sprout
  if (stage === 'seedling') {
    return (
      <motion.svg
        width={size}
        height={size}
        viewBox="0 0 24 24"
        initial={{ scale: 0, y: 5 }}
        animate={{ scale: 1, y: 0 }}
        transition={{ type: 'spring', stiffness: 300, damping: 20 }}
      >
        {/* Stem */}
        <line x1="12" y1="20" x2="12" y2="14" stroke="#10B981" strokeWidth="1.5" />
        {/* Small leaves */}
        <circle cx="10" cy="15" r="1.5" fill="#34D399" />
        <circle cx="14" cy="15" r="1.5" fill="#34D399" />
      </motion.svg>
    )
  }
  
  // Sprout - stem with leaves
  if (stage === 'sprout') {
    return (
      <motion.svg
        width={size}
        height={size}
        viewBox="0 0 24 24"
        initial={{ scale: 0, y: 8 }}
        animate={{ scale: 1, y: 0 }}
        transition={{ type: 'spring', stiffness: 300, damping: 20 }}
      >
        {/* Stem */}
        <line x1="12" y1="20" x2="12" y2="10" stroke="#10B981" strokeWidth="2" />
        {/* Leaves */}
        <ellipse cx="9" cy="13" rx="3" ry="2" fill="#34D399" />
        <ellipse cx="15" cy="13" rx="3" ry="2" fill="#34D399" />
        <ellipse cx="9" cy="16" rx="2.5" ry="1.5" fill="#10B981" />
        <ellipse cx="15" cy="16" rx="2.5" ry="1.5" fill="#10B981" />
      </motion.svg>
    )
  }
  
  // Tree - triangular shape
  if (stage === 'tree') {
    return (
      <motion.svg
        width={size}
        height={size}
        viewBox="0 0 24 24"
        initial={{ scale: 0, y: 10 }}
        animate={{ scale: 1, y: 0 }}
        transition={{ type: 'spring', stiffness: 300, damping: 20 }}
      >
        {/* Trunk */}
        <rect x="10" y="16" width="4" height="5" rx="1" fill="#78350F" />
        {/* Tree layers */}
        <path d="M12 4 L8 10 L16 10 Z" fill="#10B981" />
        <path d="M12 8 L7 14 L17 14 Z" fill="#059669" />
        <path d="M12 12 L6 18 L18 18 Z" fill="#047857" />
      </motion.svg>
    )
  }
  
  // Flowering - animated bloom
  return (
    <motion.svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      initial={{ scale: 0, y: 10 }}
      animate={{ scale: 1, y: 0 }}
      transition={{ type: 'spring', stiffness: 300, damping: 20 }}
    >
      {/* Trunk */}
      <rect x="10" y="16" width="4" height="5" rx="1" fill="#78350F" />
      {/* Tree layers */}
      <path d="M12 4 L8 10 L16 10 Z" fill="#10B981" />
      <path d="M12 8 L7 14 L17 14 Z" fill="#059669" />
      <path d="M12 12 L6 18 L18 18 Z" fill="#047857" />
      
      {/* Flowers */}
      {[0, 1, 2, 3].map((i) => (
        <motion.circle
          key={i}
          cx={12 + Math.cos((i * Math.PI) / 2) * 6}
          cy={8 + Math.sin((i * Math.PI) / 2) * 6}
          r="2"
          fill="#F472B6"
          initial={{ scale: 0 }}
          animate={{ scale: [0, 1.2, 1] }}
          transition={{
            delay: 0.3 + i * 0.1,
            duration: 0.5,
            ease: 'easeOut'
          }}
        />
      ))}
      
      {/* Center flower */}
      <motion.circle
        cx="12"
        cy="8"
        r="2.5"
        fill="#EC4899"
        initial={{ scale: 0 }}
        animate={{ scale: [0, 1.3, 1] }}
        transition={{
          delay: 0.7,
          duration: 0.5,
          ease: 'easeOut'
        }}
      />
    </motion.svg>
  )
}
