// Authentication modal with tab switching

import { motion, AnimatePresence } from 'motion/react'
import { X } from 'lucide-react'
import { useAuthStore } from '../../store/auth-store'
import { LoginForm } from './LoginForm'
import { SignupForm } from './SignupForm'
import { ForgotPasswordForm } from './ForgotPasswordForm'

export function AuthModal() {
  const { authModalOpen, authModalView, closeAuthModal, setAuthModalView } = useAuthStore()
  
  if (!authModalOpen) return null
  
  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
        {/* Backdrop */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={closeAuthModal}
          className="absolute inset-0 bg-black/50 backdrop-blur-sm"
        />
        
        {/* Modal */}
        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 20 }}
          transition={{
            type: 'spring',
            stiffness: 300,
            damping: 30,
          }}
          className="relative w-full max-w-md bg-surface rounded-3xl shadow-elevated p-8"
        >
          {/* Close button */}
          <button
            onClick={closeAuthModal}
            className="absolute top-4 right-4 p-2 text-text-tertiary hover:text-text-primary
                     transition-colors rounded-lg hover:bg-background"
            aria-label="Close modal"
          >
            <X className="w-5 h-5" />
          </button>
          
          {/* Logo/Header */}
          <div className="text-center mb-8">
            <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl 
                          bg-gradient-to-br from-primary to-secondary mb-4">
              <span className="text-3xl">🌱</span>
            </div>
            <h2 className="text-2xl font-display font-bold text-text-primary">
              {authModalView === 'login' && 'Welcome Back'}
              {authModalView === 'signup' && 'Join Momentum'}
              {authModalView === 'forgot-password' && 'Reset Password'}
            </h2>
          </div>
          
          {/* Form Content */}
          <AnimatePresence mode="wait">
            {authModalView === 'login' && (
              <LoginForm
                key="login"
                onSwitchToSignup={() => setAuthModalView('signup')}
                onSwitchToForgotPassword={() => setAuthModalView('forgot-password')}
              />
            )}
            
            {authModalView === 'signup' && (
              <SignupForm
                key="signup"
                onSwitchToLogin={() => setAuthModalView('login')}
              />
            )}
            
            {authModalView === 'forgot-password' && (
              <ForgotPasswordForm
                key="forgot-password"
                onBackToLogin={() => setAuthModalView('login')}
              />
            )}
          </AnimatePresence>
        </motion.div>
      </div>
    </AnimatePresence>
  )
}
