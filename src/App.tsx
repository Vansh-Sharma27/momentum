// Main app layout with routing

import { useEffect } from 'react'
import { Outlet } from 'react-router'
import { Header } from './components/Header'
import { AuthModal } from './components/auth/AuthModal'
import { useAuthStore } from './store/auth-store'

export default function App() {
  const { checkAuth } = useAuthStore()
  
  useEffect(() => {
    checkAuth()
  }, [checkAuth])
  
  return (
    <div className="min-h-screen">
      {/* Skip to main content link for screen readers */}
      <a
        href="#main-content"
        className="skip-to-main has-proper-size focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
      >
        Skip to main content
      </a>
      
      <Header />
      
      <main id="main-content" role="main">
        <Outlet />
      </main>
      
      <AuthModal />
    </div>
  )
}
