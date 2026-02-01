// Account settings panel

import { useState } from 'react'
import { motion, AnimatePresence } from 'motion/react'
import { ChevronDown, Lock, Bell } from 'lucide-react'
import { AuthInput } from '../auth/AuthInput'
import { AuthButton } from '../auth/AuthButton'
import { changePassword } from '../../lib/api'

export function AccountSettings() {
  const [isExpanded, setIsExpanded] = useState(false)
  const [currentPassword, setCurrentPassword] = useState('')
  const [newPassword, setNewPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState(false)
  
  const handlePasswordChange = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    setSuccess(false)
    
    if (newPassword !== confirmPassword) {
      setError('Passwords do not match')
      return
    }
    
    if (newPassword.length < 8) {
      setError('Password must be at least 8 characters')
      return
    }
    
    setLoading(true)
    try {
      await changePassword(currentPassword, newPassword)
      setSuccess(true)
      setCurrentPassword('')
      setNewPassword('')
      setConfirmPassword('')
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to change password')
    } finally {
      setLoading(false)
    }
  }
  
  return (
    <div className="space-y-4">
      <button
        onClick={() => setIsExpanded(!isExpanded)}
        className="w-full flex items-center justify-between p-4 bg-surface 
                 rounded-2xl border border-border hover:shadow-soft transition-all"
      >
        <span className="font-semibold text-text-primary">Account Settings</span>
        <motion.div
          animate={{ rotate: isExpanded ? 180 : 0 }}
          transition={{ duration: 0.3 }}
        >
          <ChevronDown className="w-5 h-5 text-text-tertiary" />
        </motion.div>
      </button>
      
      <AnimatePresence>
        {isExpanded && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.3 }}
            className="overflow-hidden"
          >
            <div className="p-6 bg-surface rounded-2xl border border-border space-y-6">
              {/* Password change section */}
              <div className="space-y-4">
                <h3 className="font-semibold text-text-primary flex items-center gap-2">
                  <Lock className="w-4 h-4" />
                  Change Password
                </h3>
                
                <form onSubmit={handlePasswordChange} className="space-y-4">
                  <AuthInput
                    label="Current Password"
                    type="password"
                    value={currentPassword}
                    onChange={(e) => setCurrentPassword(e.target.value)}
                    placeholder="Enter current password"
                  />
                  
                  <AuthInput
                    label="New Password"
                    type="password"
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    placeholder="At least 8 characters"
                  />
                  
                  <AuthInput
                    label="Confirm New Password"
                    type="password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="Confirm new password"
                  />
                  
                  {error && (
                    <p className="text-sm text-red-500">{error}</p>
                  )}
                  
                  {success && (
                    <p className="text-sm text-success">Password changed successfully!</p>
                  )}
                  
                  <AuthButton loading={loading} type="submit">
                    Update Password
                  </AuthButton>
                </form>
              </div>
              
              {/* Notification preferences */}
              <div className="space-y-4 pt-6 border-t border-border">
                <h3 className="font-semibold text-text-primary flex items-center gap-2">
                  <Bell className="w-4 h-4" />
                  Notifications
                </h3>
                
                <div className="space-y-3">
                  <label className="flex items-center justify-between">
                    <span className="text-sm text-text-secondary">Daily reminders</span>
                    <input type="checkbox" className="w-4 h-4 rounded" defaultChecked />
                  </label>
                  
                  <label className="flex items-center justify-between">
                    <span className="text-sm text-text-secondary">Achievement alerts</span>
                    <input type="checkbox" className="w-4 h-4 rounded" defaultChecked />
                  </label>
                  
                  <label className="flex items-center justify-between">
                    <span className="text-sm text-text-secondary">Weekly summaries</span>
                    <input type="checkbox" className="w-4 h-4 rounded" />
                  </label>
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
