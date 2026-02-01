import { motion } from 'motion/react'

interface PlantGrowthProps {
  streak: number
  paused?: boolean
  size?: 'sm' | 'md' | 'lg'
}

type PlantStage = 'seedling' | 'sprout' | 'tree' | 'flowering'

function getPlantStage(streak: number): PlantStage {
  if (streak <= 2) return 'seedling'
  if (streak <= 6) return 'sprout'
  if (streak <= 13) return 'tree'
  return 'flowering'
}

const sizeMap = {
  sm: { width: 32, height: 32, scale: 0.5 },
  md: { width: 48, height: 48, scale: 0.75 },
  lg: { width: 64, height: 64, scale: 1 },
}

export function PlantGrowth({ streak, paused = false, size = 'md' }: PlantGrowthProps) {
  const stage = getPlantStage(streak)
  const { width, height, scale } = sizeMap[size]

  return (
    <div
      className="relative flex items-center justify-center"
      style={{ width, height }}
    >
      <svg
        viewBox="0 0 64 64"
        style={{
          width: width * 1.2,
          height: height * 1.2,
          transform: `scale(${scale})`,
        }}
        className="overflow-visible"
      >
        {stage === 'seedling' && <Seedling paused={paused} />}
        {stage === 'sprout' && <Sprout paused={paused} />}
        {stage === 'tree' && <Tree paused={paused} />}
        {stage === 'flowering' && <FloweringTree paused={paused} />}
      </svg>

      {paused && (
        <div className="absolute inset-0 flex items-center justify-center">
          <div className="w-2 h-2 rounded-full bg-text-muted/30" />
        </div>
      )}
    </div>
  )
}

function Seedling({ paused }: { paused: boolean }) {
  return (
    <g>
      {/* Ground/soil hint */}
      <motion.ellipse
        cx="32"
        cy="54"
        rx="12"
        ry="4"
        fill="#8B7355"
        opacity={0.3}
        initial={{ scale: 0 }}
        animate={{ scale: 1 }}
        transition={{ duration: 0.3 }}
      />

      {/* Seedling - small green dot emerging */}
      <motion.circle
        cx="32"
        cy="48"
        r="6"
        fill={paused ? '#94A3B8' : '#22C55E'}
        initial={{ scale: 0, y: 10 }}
        animate={{
          scale: paused ? 1 : [1, 1.1, 1],
          y: 0,
        }}
        transition={{
          scale: {
            repeat: paused ? 0 : Infinity,
            duration: 2,
            ease: 'easeInOut',
          },
          y: { duration: 0.5, ease: 'easeOut' }
        }}
      />

      {/* Tiny leaf bud hint */}
      <motion.path
        d="M32 42 Q34 40 36 42 Q34 44 32 42"
        fill={paused ? '#94A3B8' : '#4ADE80'}
        initial={{ opacity: 0, scale: 0 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ delay: 0.3, duration: 0.4 }}
      />
    </g>
  )
}

function Sprout({ paused }: { paused: boolean }) {
  return (
    <g>
      {/* Ground shadow */}
      <motion.ellipse
        cx="32"
        cy="56"
        rx="14"
        ry="4"
        fill="#8B7355"
        opacity={0.25}
        initial={{ scale: 0 }}
        animate={{ scale: 1 }}
        transition={{ duration: 0.3 }}
      />

      {/* Main stem */}
      <motion.path
        d="M32 52 L32 36"
        stroke={paused ? '#94A3B8' : '#22C55E'}
        strokeWidth="3"
        strokeLinecap="round"
        fill="none"
        initial={{ pathLength: 0 }}
        animate={{ pathLength: 1 }}
        transition={{ duration: 0.6, ease: 'easeOut' }}
      />

      {/* Left leaf */}
      <motion.path
        d="M32 44 Q24 38 20 42 Q24 48 32 44"
        fill={paused ? '#94A3B8' : '#4ADE80'}
        initial={{ scale: 0, originX: '32px', originY: '44px' }}
        animate={{
          scale: 1,
          rotate: paused ? 0 : [-2, 2, -2],
        }}
        transition={{
          scale: { duration: 0.4, delay: 0.3 },
          rotate: {
            repeat: Infinity,
            duration: 3,
            ease: 'easeInOut',
          }
        }}
      />

      {/* Right leaf */}
      <motion.path
        d="M32 40 Q40 34 44 38 Q40 44 32 40"
        fill={paused ? '#94A3B8' : '#4ADE80'}
        initial={{ scale: 0, originX: '32px', originY: '40px' }}
        animate={{
          scale: 1,
          rotate: paused ? 0 : [2, -2, 2],
        }}
        transition={{
          scale: { duration: 0.4, delay: 0.5 },
          rotate: {
            repeat: Infinity,
            duration: 3.5,
            ease: 'easeInOut',
            delay: 0.5,
          }
        }}
      />

      {/* Leaf vein details */}
      <motion.path
        d="M32 44 L26 42"
        stroke={paused ? '#64748B' : '#16A34A'}
        strokeWidth="0.5"
        opacity={0.5}
        initial={{ pathLength: 0 }}
        animate={{ pathLength: 1 }}
        transition={{ delay: 0.7, duration: 0.3 }}
      />
      <motion.path
        d="M32 40 L38 37"
        stroke={paused ? '#64748B' : '#16A34A'}
        strokeWidth="0.5"
        opacity={0.5}
        initial={{ pathLength: 0 }}
        animate={{ pathLength: 1 }}
        transition={{ delay: 0.8, duration: 0.3 }}
      />
    </g>
  )
}

function Tree({ paused }: { paused: boolean }) {
  return (
    <g>
      {/* Ground shadow */}
      <motion.ellipse
        cx="32"
        cy="58"
        rx="16"
        ry="5"
        fill="#8B7355"
        opacity={0.2}
        initial={{ scale: 0 }}
        animate={{ scale: 1 }}
        transition={{ duration: 0.3 }}
      />

      {/* Main trunk */}
      <motion.path
        d="M32 56 L32 28"
        stroke={paused ? '#78716C' : '#8B7355'}
        strokeWidth="4"
        strokeLinecap="round"
        fill="none"
        initial={{ pathLength: 0 }}
        animate={{ pathLength: 1 }}
        transition={{ duration: 0.5 }}
      />

      {/* Left branch */}
      <motion.path
        d="M32 38 L24 30"
        stroke={paused ? '#78716C' : '#8B7355'}
        strokeWidth="2.5"
        strokeLinecap="round"
        fill="none"
        initial={{ pathLength: 0 }}
        animate={{ pathLength: 1 }}
        transition={{ duration: 0.3, delay: 0.3 }}
      />

      {/* Right branch */}
      <motion.path
        d="M32 34 L40 26"
        stroke={paused ? '#78716C' : '#8B7355'}
        strokeWidth="2.5"
        strokeLinecap="round"
        fill="none"
        initial={{ pathLength: 0 }}
        animate={{ pathLength: 1 }}
        transition={{ duration: 0.3, delay: 0.4 }}
      />

      {/* Foliage clusters - geometric triangular shapes */}
      <motion.polygon
        points="32,8 18,28 46,28"
        fill={paused ? '#94A3B8' : '#22C55E'}
        initial={{ scale: 0, y: 10 }}
        animate={{
          scale: 1,
          y: 0,
        }}
        transition={{ duration: 0.4, delay: 0.5 }}
        style={{ transformOrigin: '32px 20px' }}
      />

      <motion.polygon
        points="32,14 22,30 42,30"
        fill={paused ? '#64748B' : '#16A34A'}
        initial={{ scale: 0, y: 10 }}
        animate={{
          scale: 1,
          y: 0,
        }}
        transition={{ duration: 0.4, delay: 0.6 }}
        style={{ transformOrigin: '32px 24px' }}
      />

      {/* Subtle foliage animation */}
      <motion.polygon
        points="32,10 20,26 44,26"
        fill={paused ? '#94A3B8' : '#4ADE80'}
        opacity={0.6}
        initial={{ scale: 0 }}
        animate={{
          scale: paused ? 1 : [1, 1.02, 1],
        }}
        transition={{
          scale: {
            repeat: Infinity,
            duration: 4,
            ease: 'easeInOut',
          }
        }}
        style={{ transformOrigin: '32px 20px' }}
      />
    </g>
  )
}

function FloweringTree({ paused }: { paused: boolean }) {
  // Color palette for flowering animation
  const flowerColors = ['#F472B6', '#FB923C', '#FACC15', '#A78BFA', '#22D3EE']

  return (
    <g>
      {/* Ground shadow - larger */}
      <motion.ellipse
        cx="32"
        cy="60"
        rx="20"
        ry="6"
        fill="#8B7355"
        opacity={0.15}
        initial={{ scale: 0 }}
        animate={{ scale: 1 }}
        transition={{ duration: 0.3 }}
      />

      {/* Main trunk - thicker */}
      <motion.path
        d="M32 58 L32 24"
        stroke={paused ? '#78716C' : '#6B4423'}
        strokeWidth="5"
        strokeLinecap="round"
        fill="none"
        initial={{ pathLength: 0 }}
        animate={{ pathLength: 1 }}
        transition={{ duration: 0.5 }}
      />

      {/* Branches */}
      <motion.path
        d="M32 40 L20 32 M32 34 L44 24 M32 28 L24 20"
        stroke={paused ? '#78716C' : '#6B4423'}
        strokeWidth="3"
        strokeLinecap="round"
        fill="none"
        initial={{ pathLength: 0 }}
        animate={{ pathLength: 1 }}
        transition={{ duration: 0.4, delay: 0.3 }}
      />

      {/* Rich foliage base */}
      <motion.path
        d="M32 6 Q12 18 16 32 Q20 40 32 38 Q44 40 48 32 Q52 18 32 6"
        fill={paused ? '#64748B' : '#15803D'}
        initial={{ scale: 0 }}
        animate={{ scale: 1 }}
        transition={{ duration: 0.5, delay: 0.4 }}
        style={{ transformOrigin: '32px 22px' }}
      />

      {/* Lighter foliage overlay */}
      <motion.path
        d="M32 8 Q16 18 20 28 Q24 34 32 32 Q40 34 44 28 Q48 18 32 8"
        fill={paused ? '#94A3B8' : '#22C55E'}
        initial={{ scale: 0 }}
        animate={{
          scale: paused ? 1 : [1, 1.03, 1],
        }}
        transition={{
          scale: {
            repeat: Infinity,
            duration: 3,
            ease: 'easeInOut',
          }
        }}
        style={{ transformOrigin: '32px 20px' }}
      />

      {/* Animated flowers - color shifting */}
      {!paused && (
        <>
          <FlowerDot cx={22} cy={18} colors={flowerColors} delay={0} />
          <FlowerDot cx={42} cy={16} colors={flowerColors} delay={0.5} />
          <FlowerDot cx={32} cy={12} colors={flowerColors} delay={1} />
          <FlowerDot cx={26} cy={26} colors={flowerColors} delay={1.5} />
          <FlowerDot cx={38} cy={24} colors={flowerColors} delay={2} />
          <FlowerDot cx={18} cy={28} colors={flowerColors} delay={0.3} />
          <FlowerDot cx={46} cy={26} colors={flowerColors} delay={0.8} />
          <FlowerDot cx={30} cy={20} colors={flowerColors} delay={1.2} />
          <FlowerDot cx={36} cy={18} colors={flowerColors} delay={1.8} />
        </>
      )}

      {/* Static flowers when paused */}
      {paused && (
        <>
          <circle cx={22} cy={18} r={2.5} fill="#94A3B8" />
          <circle cx={42} cy={16} r={2.5} fill="#94A3B8" />
          <circle cx={32} cy={12} r={2.5} fill="#94A3B8" />
          <circle cx={26} cy={26} r={2.5} fill="#94A3B8" />
          <circle cx={38} cy={24} r={2.5} fill="#94A3B8" />
        </>
      )}

      {/* Sparkle effects for flowering stage */}
      {!paused && (
        <>
          <Sparkle cx={16} cy={10} delay={0.2} />
          <Sparkle cx={48} cy={14} delay={0.7} />
          <Sparkle cx={32} cy={4} delay={1.2} />
        </>
      )}
    </g>
  )
}

function FlowerDot({ cx, cy, colors, delay }: { cx: number; cy: number; colors: string[]; delay: number }) {
  return (
    <motion.circle
      cx={cx}
      cy={cy}
      r={2.5}
      initial={{ scale: 0 }}
      animate={{
        scale: [0.8, 1.2, 0.8],
        fill: colors,
      }}
      transition={{
        scale: {
          repeat: Infinity,
          duration: 2,
          delay,
          ease: 'easeInOut',
        },
        fill: {
          repeat: Infinity,
          duration: colors.length * 1.5,
          delay,
          ease: 'easeInOut',
        },
      }}
    />
  )
}

function Sparkle({ cx, cy, delay }: { cx: number; cy: number; delay: number }) {
  return (
    <motion.g
      initial={{ opacity: 0, scale: 0 }}
      animate={{
        opacity: [0, 1, 0],
        scale: [0, 1, 0],
      }}
      transition={{
        repeat: Infinity,
        duration: 2,
        delay,
        ease: 'easeInOut',
      }}
    >
      <motion.path
        d={`M${cx} ${cy - 3} L${cx} ${cy + 3} M${cx - 3} ${cy} L${cx + 3} ${cy}`}
        stroke="#FACC15"
        strokeWidth="1"
        strokeLinecap="round"
      />
    </motion.g>
  )
}

export { getPlantStage }
export type { PlantStage }
