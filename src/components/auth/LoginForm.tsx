// Login form component

import { useState } from 'react'
import { motion } from 'motion/react'
import { Mail, Lock } from 'lucide-react'
import { AuthInput } from './AuthInput'
import { AuthButton } from './AuthButton'
import { useAuthStore } from '../../store/auth-store'

interface LoginFormProps {
  onSwitchToSignup: () => void
  onSwitchToForgotPassword: () => void
}

export function LoginForm({ onSwitchToSignup, onSwitchToForgotPassword }: LoginFormProps) {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [errors, setErrors] = useState<{ email?: string; password?: string }>({})
  
  const { login, authLoading, authError } = useAuthStore()
  
  const validate = () => {
    const newErrors: { email?: string; password?: string } = {}
    
    if (!email) {
      newErrors.email = 'Email is required'
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      newErrors.email = 'Invalid email format'
    }
    
    if (!password) {
      newErrors.password = 'Password is required'
    }
    
    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }
  
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    
    if (!validate()) return
    
    try {
      await login(email, password)
    } catch (error) {
      // Error handled in store
    }
  }
  
  return (
    <motion.form
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -10 }}
      transition={{ duration: 0.2 }}
      onSubmit={handleSubmit}
      className="space-y-6"
    >
      <div className="space-y-4">
        <AuthInput
          label="Email"
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          error={errors.email}
          icon={<Mail className="w-5 h-5" />}
          placeholder="demo@demo.com"
          autoComplete="email"
        />
        
        <AuthInput
          label="Password"
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          error={errors.password}
          icon={<Lock className="w-5 h-5" />}
          placeholder="Enter your password"
          autoComplete="current-password"
        />
      </div>
      
      {authError && (
        <motion.div
          initial={{ opacity: 0, x: -10 }}
          animate={{ opacity: 1, x: 0 }}
          className="p-3 rounded-lg bg-red-50 border border-red-200"
        >
          <p className="text-sm text-red-600">{authError}</p>
        </motion.div>
      )}
      
      <div className="flex items-center justify-between text-sm">
        <button
          type="button"
          onClick={onSwitchToForgotPassword}
          className="text-primary hover:text-primary-dark transition-colors"
        >
          Forgot password?
        </button>
      </div>
      
      <div className="space-y-3">
        <AuthButton loading={authLoading} type="submit">
          Sign In
        </AuthButton>
        
        <div className="text-center text-sm text-text-secondary">
          Don't have an account?{' '}
          <button
            type="button"
            onClick={onSwitchToSignup}
            className="text-primary hover:text-primary-dark font-semibold transition-colors"
          >
            Sign Up
          </button>
        </div>
      </div>
      
      <div className="pt-4 border-t border-border">
        <p className="text-xs text-center text-text-tertiary">
          Try demo mode: <span className="font-mono">demo@demo.com</span>
        </p>
      </div>
    </motion.form>
  )
}
