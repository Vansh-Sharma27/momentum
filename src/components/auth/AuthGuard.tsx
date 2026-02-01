// Route protection component

import { useEffect } from 'react'
import { useNavigate } from 'react-router'
import { useAuthStore } from '../../store/auth-store'

interface AuthGuardProps {
  children: React.ReactNode
}

export function AuthGuard({ children }: AuthGuardProps) {
  const navigate = useNavigate()
  const { isAuthenticated, openAuthModal, token } = useAuthStore()
  
  useEffect(() => {
    // If not authenticated and not demo mode
    if (!isAuthenticated || (!token)) {
      openAuthModal('login')
      navigate('/')
    }
  }, [isAuthenticated, token, openAuthModal, navigate])
  
  // Don't render protected content if not authenticated
  if (!isAuthenticated) {
    return null
  }
  
  return <>{children}</>
}
