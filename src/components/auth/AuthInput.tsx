// Reusable styled input component for auth forms

import { motion } from 'motion/react'
import { type ComponentProps, forwardRef } from 'react'

interface AuthInputProps extends ComponentProps<'input'> {
  label: string
  error?: string
  icon?: React.ReactNode
}

export const AuthInput = forwardRef<HTMLInputElement, AuthInputProps>(
  ({ label, error, icon, className = '', ...props }, ref) => {
    return (
      <div className="space-y-1.5">
        <label className="block text-sm font-medium text-text-secondary">
          {label}
        </label>
        <div className="relative">
          {icon && (
            <div className="absolute left-3 top-1/2 -translate-y-1/2 text-text-tertiary">
              {icon}
            </div>
          )}
          <input
            ref={ref}
            className={`
              w-full rounded-xl border border-border bg-surface px-4 py-3
              text-text-primary transition-all duration-200
              ${icon ? 'pl-11' : ''}
              focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/50
              disabled:cursor-not-allowed disabled:opacity-50
              ${error ? 'border-red-500 focus:border-red-500 focus:ring-red-500/50' : ''}
              ${className}
            `}
            {...props}
          />
        </div>
        {error && (
          <motion.p
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-sm text-red-500"
          >
            {error}
          </motion.p>
        )}
      </div>
    )
  }
)

AuthInput.displayName = 'AuthInput'
