import { motion } from 'motion/react'
import { NavLink } from 'react-router'
import { Sprout, Home, Calendar, User, LogIn } from 'lucide-react'
import { useAuthStore } from '../store/auth-store'

export function Header() {
  const { isAuthenticated, user, openAuthModal, logout } = useAuthStore()

  return (
    <motion.header
      initial={{ opacity: 0, y: -20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
      className="border-b border-border bg-surface/80 backdrop-blur-sm sticky top-0 z-40"
    >
      <div className="max-w-xl mx-auto px-5 py-4 flex items-center justify-between">
        {/* Logo */}
        <NavLink
          to="/"
          className="flex items-center gap-3"
        >
          <motion.div
            whileHover={{ scale: 1.05 }}
            className="w-10 h-10 rounded-xl bg-gradient-to-br from-primary to-secondary 
                     flex items-center justify-center"
            style={{ boxShadow: 'var(--shadow-soft)' }}
          >
            <Sprout className="w-5 h-5 text-white" />
          </motion.div>
          <span className="text-xl font-display font-bold text-text-primary">
            Momentum
          </span>
        </NavLink>

        {/* Navigation */}
        <nav className="flex items-center gap-1" role="navigation" aria-label="Main navigation">
          <NavLink
            to="/"
            className={({ isActive }) => `
              flex items-center gap-2 px-4 py-2 rounded-xl transition-all
              focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary
              ${isActive 
                ? 'bg-primary text-white' 
                : 'text-text-secondary hover:text-text-primary hover:bg-background'
              }
            `}
            aria-label="Home"
          >
            <Home className="w-4 h-4" />
            <span className="text-sm font-medium hidden sm:inline">Home</span>
          </NavLink>

          <NavLink
            to="/calendar"
            className={({ isActive }) => `
              flex items-center gap-2 px-4 py-2 rounded-xl transition-all
              focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary
              ${isActive 
                ? 'bg-primary text-white' 
                : 'text-text-secondary hover:text-text-primary hover:bg-background'
              }
            `}
            aria-label="Calendar"
          >
            <Calendar className="w-4 h-4" />
            <span className="text-sm font-medium hidden sm:inline">Calendar</span>
          </NavLink>

          <NavLink
            to="/profile"
            className={({ isActive }) => `
              flex items-center gap-2 px-4 py-2 rounded-xl transition-all
              focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary
              ${isActive 
                ? 'bg-primary text-white' 
                : 'text-text-secondary hover:text-text-primary hover:bg-background'
              }
            `}
            aria-label="Profile"
          >
            <User className="w-4 h-4" />
            <span className="text-sm font-medium hidden sm:inline">Profile</span>
          </NavLink>
        </nav>

        {/* Auth Button */}
        <div>
          {isAuthenticated ? (
            <div className="flex items-center gap-2">
              <span className="text-sm text-text-secondary hidden sm:inline">
                {user?.name}
              </span>
              <button
                onClick={logout}
                className="text-xs px-3 py-1.5 rounded-lg text-text-tertiary 
                         hover:text-text-primary hover:bg-background transition-all
                         focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
              >
                Logout
              </button>
            </div>
          ) : (
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => openAuthModal('login')}
              className="flex items-center gap-2 px-4 py-2 rounded-xl bg-primary 
                       text-white hover:bg-primary-dark transition-all
                       focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
              aria-label="Sign in"
            >
              <LogIn className="w-4 h-4" />
              <span className="text-sm font-medium hidden sm:inline">Sign In</span>
            </motion.button>
          )}
        </div>
      </div>
    </motion.header>
  )
}
