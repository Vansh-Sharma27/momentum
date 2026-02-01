// Submit button with loading state

import { motion } from 'motion/react'
import { Loader2 } from 'lucide-react'

interface AuthButtonProps {
  children: React.ReactNode
  loading?: boolean
  disabled?: boolean
  type?: 'button' | 'submit'
  onClick?: () => void
  variant?: 'primary' | 'secondary'
}

export function AuthButton({
  children,
  loading = false,
  disabled = false,
  type = 'submit',
  onClick,
  variant = 'primary',
}: AuthButtonProps) {
  const isPrimary = variant === 'primary'
  
  return (
    <motion.button
      type={type}
      onClick={onClick}
      disabled={disabled || loading}
      whileHover={{ scale: disabled || loading ? 1 : 1.02 }}
      whileTap={{ scale: disabled || loading ? 1 : 0.98 }}
      className={`
        w-full rounded-xl px-6 py-3 font-semibold
        transition-all duration-200 flex items-center justify-center gap-2
        focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2
        disabled:cursor-not-allowed disabled:opacity-50
        ${
          isPrimary
            ? 'bg-primary text-white hover:bg-primary-dark focus-visible:ring-primary'
            : 'bg-surface border-2 border-border text-text-primary hover:bg-background focus-visible:ring-border'
        }
      `}
    >
      {loading && <Loader2 className="w-4 h-4 animate-spin" />}
      {children}
    </motion.button>
  )
}
