// Forgot password form component

import { useState } from 'react'
import { motion } from 'motion/react'
import { Mail, CheckCircle } from 'lucide-react'
import { AuthInput } from './AuthInput'
import { AuthButton } from './AuthButton'
import { forgotPassword } from '../../lib/auth'

interface ForgotPasswordFormProps {
  onBackToLogin: () => void
}

export function ForgotPasswordForm({ onBackToLogin }: ForgotPasswordFormProps) {
  const [email, setEmail] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const [success, setSuccess] = useState(false)
  
  const validate = () => {
    if (!email) {
      setError('Email is required')
      return false
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setError('Invalid email format')
      return false
    }
    setError('')
    return true
  }
  
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    
    if (!validate()) return
    
    setLoading(true)
    try {
      await forgotPassword(email)
      setSuccess(true)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to send reset email')
    } finally {
      setLoading(false)
    }
  }
  
  if (success) {
    return (
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="space-y-6 text-center"
      >
        <div className="flex justify-center">
          <div className="w-16 h-16 rounded-full bg-green-100 flex items-center justify-center">
            <CheckCircle className="w-8 h-8 text-green-600" />
          </div>
        </div>
        
        <div className="space-y-2">
          <h3 className="text-xl font-semibold text-text-primary">Check your email</h3>
          <p className="text-sm text-text-secondary">
            We've sent a password reset link to <strong>{email}</strong>
          </p>
        </div>
        
        <AuthButton onClick={onBackToLogin} variant="secondary">
          Back to Sign In
        </AuthButton>
      </motion.div>
    )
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
      <div className="space-y-2 text-center">
        <h3 className="text-xl font-semibold text-text-primary">Forgot your password?</h3>
        <p className="text-sm text-text-secondary">
          Enter your email and we'll send you a reset link
        </p>
      </div>
      
      <AuthInput
        label="Email"
        type="email"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        error={error}
        icon={<Mail className="w-5 h-5" />}
        placeholder="you@example.com"
        autoComplete="email"
      />
      
      <div className="space-y-3">
        <AuthButton loading={loading} type="submit">
          Send Reset Link
        </AuthButton>
        
        <AuthButton onClick={onBackToLogin} variant="secondary" type="button">
          Back to Sign In
        </AuthButton>
      </div>
    </motion.form>
  )
}
