// Profile edit modal

import { useState } from 'react'
import { motion, AnimatePresence } from 'motion/react'
import { X } from 'lucide-react'
import { AuthInput } from '../auth/AuthInput'
import { AuthButton } from '../auth/AuthButton'
import { updateUserProfile } from '../../lib/api'
import { useUserStore } from '../../store/user-store'
import { useAuthStore } from '../../store/auth-store'

const AVATAR_PRESETS = ['🌱', '🌿', '🌳', '🌸', '🌺', '🌻', '🌷', '🌹', '🪴', '🌾', '🍀', '🌵']

interface ProfileEditModalProps {
  isOpen: boolean
  onClose: () => void
}

export function ProfileEditModal({ isOpen, onClose }: ProfileEditModalProps) {
  const { user, setUser } = useUserStore()
  const authUser = useAuthStore((state) => state.user)
  
  const [name, setName] = useState(user?.name || authUser?.name || '')
  const [avatar, setAvatar] = useState(user?.avatar || authUser?.avatar || '🌱')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  
  if (!isOpen) return null
  
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    
    if (!name.trim()) {
      setError('Name is required')
      return
    }
    
    setLoading(true)
    try {
      const updated = await updateUserProfile({ name: name.trim(), avatar })
      setUser(updated)
      onClose()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to update profile')
    } finally {
      setLoading(false)
    }
  }
  
  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
        {/* Backdrop */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="absolute inset-0 bg-black/50 backdrop-blur-sm"
        />
        
        {/* Modal */}
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0.95 }}
          transition={{ type: 'spring', stiffness: 300, damping: 30 }}
          className="relative w-full max-w-md bg-surface rounded-3xl shadow-elevated p-8"
        >
          {/* Close button */}
          <button
            onClick={onClose}
            className="absolute top-4 right-4 p-2 text-text-tertiary 
                     hover:text-text-primary transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
          
          <h2 className="text-2xl font-display font-bold text-text-primary mb-6">
            Edit Profile
          </h2>
          
          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Avatar selection */}
            <div className="space-y-3">
              <label className="block text-sm font-medium text-text-secondary">
                Choose Avatar
              </label>
              <div className="grid grid-cols-6 gap-2">
                {AVATAR_PRESETS.map((preset) => (
                  <button
                    key={preset}
                    type="button"
                    onClick={() => setAvatar(preset)}
                    className={`
                      w-full aspect-square rounded-xl flex items-center justify-center
                      text-2xl transition-all
                      ${avatar === preset 
                        ? 'bg-primary/20 ring-2 ring-primary scale-110' 
                        : 'bg-background hover:bg-primary/10'
                      }
                    `}
                  >
                    {preset}
                  </button>
                ))}
              </div>
            </div>
            
            {/* Name input */}
            <AuthInput
              label="Display Name"
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Your name"
            />
            
            {error && (
              <p className="text-sm text-red-500">{error}</p>
            )}
            
            <div className="flex gap-3">
              <AuthButton
                type="button"
                onClick={onClose}
                variant="secondary"
              >
                Cancel
              </AuthButton>
              <AuthButton loading={loading} type="submit">
                Save Changes
              </AuthButton>
            </div>
          </form>
        </motion.div>
      </div>
    </AnimatePresence>
  )
}
